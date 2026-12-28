import Foundation
import UIKit
import CoreMotion
import Capacitor

/// OS-generated daily totals. All mutable state is confined to the main queue.
/// Locked/suspended periods are recovered from Core Motion history on resume.
@objc(ShifoPedometerPlugin)
public class ShifoPedometerPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "ShifoPedometerPlugin"
    public let jsName = "ShifoPedometer"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "available", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "permission", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "requestPermission", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "start", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stop", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getToday", returnType: CAPPluginReturnPromise)
    ]

    private let pedometer = CMPedometer()
    private var observers: [NSObjectProtocol] = []
    private var trackingEnabled = false
    private var isStreaming = false
    private var streamGeneration = 0
    private var streamStart: Date?
    private var latestStart: Date?
    private var latestEnd: Date?
    private var latestSteps: Int?
    private var lastError: String?

    override public func load() {
        DispatchQueue.main.async { [weak self] in
            guard let self = self else { return }
            let center = NotificationCenter.default
            self.observers.append(center.addObserver(forName: UIApplication.didBecomeActiveNotification, object: nil, queue: .main) { [weak self] _ in
                self?.refreshAfterResume()
            })
            self.observers.append(center.addObserver(forName: UIApplication.didEnterBackgroundNotification, object: nil, queue: .main) { [weak self] _ in
                self?.haltStream()
                self?.emit()
            })
            self.observers.append(center.addObserver(forName: UIApplication.significantTimeChangeNotification, object: nil, queue: .main) { [weak self] _ in
                self?.clearStaleDay()
                self?.haltStream()
                self?.refreshAfterResume()
            })
        }
    }

    deinit {
        pedometer.stopUpdates()
        observers.forEach { NotificationCenter.default.removeObserver($0) }
    }

    private func dayStart(_ date: Date = Date()) -> Date {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = .current
        return calendar.startOfDay(for: date)
    }

    private func dateKey(_ date: Date) -> String {
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "en_US_POSIX")
        formatter.calendar = Calendar(identifier: .gregorian)
        formatter.timeZone = .current
        formatter.dateFormat = "yyyy-MM-dd"
        return formatter.string(from: date)
    }

    private func permissionName() -> String {
        switch CMPedometer.authorizationStatus() {
        case .authorized: return "authorized"
        case .notDetermined: return "notDetermined"
        case .denied: return "denied"
        case .restricted: return "restricted"
        @unknown default: return "unknown"
        }
    }

    private func clearStaleDay() {
        if latestStart != dayStart() {
            latestStart = nil; latestEnd = nil; latestSteps = nil; lastError = nil
        }
    }

    private func snapshot() -> JSObject {
        clearStaleDay()
        let authorized = CMPedometer.authorizationStatus() == .authorized
        let available = CMPedometer.isStepCountingAvailable()
        let iso = ISO8601DateFormatter()
        var result: JSObject = [
            "available": available, "platform": "ios", "source": "ios-cmpedometer",
            "permission": permissionName(), "date": dateKey(Date()),
            "timeZone": TimeZone.current.identifier, "periodStart": iso.string(from: dayStart()),
            "trackingEnabled": trackingEnabled,
            "liveUpdates": isStreaming && UIApplication.shared.applicationState == .active,
            "backgroundHistoryAvailable": available && authorized, "historicalDays": 7
        ]
        if authorized, let steps = latestSteps { result["steps"] = steps } else { result["steps"] = NSNull() }
        if authorized, let end = latestEnd { result["updatedAt"] = iso.string(from: end) } else { result["updatedAt"] = NSNull() }
        if let error = lastError { result["error"] = error }
        return result
    }

    private func emit() { notifyListeners("stepsChanged", data: snapshot()) }

    private func hasUsageDescription(_ call: CAPPluginCall?) -> Bool {
        let text = Bundle.main.object(forInfoDictionaryKey: "NSMotionUsageDescription") as? String
        guard let text = text, !text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else {
            call?.reject("The host app must provide NSMotionUsageDescription in Info.plist.", "MISSING_USAGE_DESCRIPTION")
            return false
        }
        return true
    }

    private func accept(_ data: CMPedometerData, start: Date) {
        clearStaleDay()
        guard start == dayStart(), data.numberOfSteps.intValue >= 0 else { return }
        // Older asynchronous queries must not replace a more recent cumulative result.
        if latestStart == start, let end = latestEnd, data.endDate < end { return }
        latestStart = start; latestEnd = data.endDate; latestSteps = data.numberOfSteps.intValue
        lastError = nil
    }

    private func queryToday(_ call: CAPPluginCall?, mayPrompt: Bool = false, attempt: Int = 0) {
        clearStaleDay()
        guard CMPedometer.isStepCountingAvailable() else { call?.resolve(snapshot()); return }
        let permission = CMPedometer.authorizationStatus()
        guard permission == .authorized || (mayPrompt && permission == .notDetermined) else {
            call?.resolve(snapshot()); return
        }
        guard hasUsageDescription(call) else { return }
        let start = dayStart(), end = Date()
        pedometer.queryPedometerData(from: start, to: end) { [weak self] data, error in
            DispatchQueue.main.async {
                guard let self = self else { call?.reject("Pedometer bridge was released.", "BRIDGE_CLOSED"); return }
                if start != self.dayStart() {
                    if attempt == 0 { self.queryToday(call, mayPrompt: false, attempt: 1) }
                    else { call?.reject("The local day changed during the query. Try again.", "DAY_CHANGED") }
                    return
                }
                guard CMPedometer.authorizationStatus() == .authorized else {
                    self.latestSteps = nil; self.latestEnd = nil; self.lastError = nil
                    self.trackingEnabled = false; self.haltStream(); self.emit(); call?.resolve(self.snapshot()); return
                }
                if let error = error {
                    self.lastError = "query-failed"; self.emit()
                    call?.reject("Core Motion could not read today's step history.", "QUERY_FAILED", error); return
                }
                guard let data = data else {
                    self.lastError = "query-failed"; self.emit()
                    call?.reject("Core Motion returned no step history.", "NO_DATA"); return
                }
                self.accept(data, start: start); self.emit(); call?.resolve(self.snapshot())
            }
        }
    }

    private func haltStream() {
        streamGeneration += 1
        pedometer.stopUpdates(); isStreaming = false; streamStart = nil
    }

    private func startStream() {
        guard trackingEnabled, UIApplication.shared.applicationState == .active,
              CMPedometer.authorizationStatus() == .authorized, CMPedometer.isStepCountingAvailable(),
              hasUsageDescription(nil) else { return }
        let start = dayStart()
        if isStreaming && streamStart == start { return }
        haltStream(); isStreaming = true; streamStart = start
        let generation = streamGeneration
        pedometer.startUpdates(from: start) { [weak self] data, error in
            DispatchQueue.main.async {
                guard let self = self, self.trackingEnabled, self.isStreaming,
                      generation == self.streamGeneration else { return }
                guard start == self.dayStart() else { self.haltStream(); self.refreshAfterResume(); return }
                if CMPedometer.authorizationStatus() != .authorized {
                    self.trackingEnabled = false; self.haltStream(); self.latestSteps = nil; self.latestEnd = nil
                    self.emit(); return
                }
                if error != nil { self.lastError = "live-update-failed"; self.emit(); return }
                if let data = data { self.accept(data, start: start); self.emit() }
            }
        }
    }

    private func refreshAfterResume() {
        clearStaleDay()
        guard trackingEnabled, UIApplication.shared.applicationState == .active else { return }
        startStream(); queryToday(nil)
    }

    @objc public func available(_ call: CAPPluginCall) {
        DispatchQueue.main.async { call.resolve(self.snapshot()) }
    }

    @objc public func permission(_ call: CAPPluginCall) {
        DispatchQueue.main.async { call.resolve(self.snapshot()) }
    }

    @objc public func requestPermission(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard UIApplication.shared.applicationState == .active else {
                call.reject("Open the app before requesting Motion & Fitness access.", "APP_INACTIVE"); return
            }
            self.queryToday(call, mayPrompt: true)
        }
    }

    @objc public func start(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard CMPedometer.isStepCountingAvailable() else { call.reject("Step counting is unavailable on this device.", "UNAVAILABLE"); return }
            guard CMPedometer.authorizationStatus() == .authorized else { call.reject("Request Motion & Fitness permission first.", "PERMISSION_REQUIRED"); return }
            guard UIApplication.shared.applicationState == .active else { call.reject("Open the app before starting updates.", "APP_INACTIVE"); return }
            guard self.hasUsageDescription(call) else { return }
            self.trackingEnabled = true; self.startStream(); self.queryToday(call)
        }
    }

    @objc public func stop(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.trackingEnabled = false; self.haltStream(); self.emit(); call.resolve(self.snapshot())
        }
    }

    @objc public func getToday(_ call: CAPPluginCall) {
        DispatchQueue.main.async { self.queryToday(call) }
    }
}
