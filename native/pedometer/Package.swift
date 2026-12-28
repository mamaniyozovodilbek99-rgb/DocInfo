// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "ShifotopPedometer",
    platforms: [.iOS(.v15)],
    products: [.library(name: "ShifotopPedometer", targets: ["ShifoPedometerPlugin"])],
    dependencies: [
        .package(url: "https://github.com/ionic-team/capacitor-swift-pm.git", from: "8.0.0")
    ],
    targets: [
        .target(
            name: "ShifoPedometerPlugin",
            dependencies: [.product(name: "Capacitor", package: "capacitor-swift-pm")],
            path: "ios/Sources/ShifoPedometerPlugin",
            resources: [.copy("PrivacyInfo.xcprivacy")],
            linkerSettings: [.linkedFramework("CoreMotion")]
        )
    ]
)
