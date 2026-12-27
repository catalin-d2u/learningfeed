// swift-tools-version:5.9
import PackageDescription
let package = Package(name: "Nucleu", platforms: [.iOS(.v17), .macOS(.v14)],
    products: [.library(name: "Nucleu", targets: ["Nucleu"])],
    targets: [.target(name: "Nucleu"), .testTarget(name: "NucleuTests", dependencies: ["Nucleu"])])
