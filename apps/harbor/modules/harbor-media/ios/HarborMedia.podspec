Pod::Spec.new do |s|
  s.name           = 'HarborMedia'
  s.version        = '0.1.0'
  s.summary        = 'Harbor media: peer-to-peer media through hm-ffi'
  s.author         = 'FUTO'
  s.homepage       = 'https://polycentric.io'
  s.license        = 'MIT'
  s.platforms      = { :ios => '16.0' }
  s.source         = { :git => '' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files   = '*.swift', 'Generated/*.swift'
  s.vendored_frameworks = 'HarborMediaFFI.xcframework'
  s.preserve_paths = 'Generated/include/*'
  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
    'SWIFT_INCLUDE_PATHS' => '$(PODS_TARGET_SRCROOT)/Generated/include',
  }
  # The app's Swift sees this module's interface, which names the C module.
  s.user_target_xcconfig = { 'SWIFT_INCLUDE_PATHS' => '$(PODS_ROOT)/../../modules/harbor-media/ios/Generated/include' }
end
