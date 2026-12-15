Pod::Spec.new do |s|
  s.name = 'LazanVideoMerger'
  s.version = '1.0.0'
  s.summary = 'On-device video merging for Lazan'
  s.description = 'Lossless local MP4 part merging for Lazan.'
  s.homepage = 'https://github.com/giftdanladi/lazan'
  s.license = 'MIT'
  s.author = 'Lazan'
  s.platforms = { :ios => '16.4' }
  s.swift_version = '5.9'
  s.source = { :git => '', :tag => s.version.to_s }
  s.dependency 'ExpoModulesCore'
  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
  s.source_files = '**/*.{h,m,mm,swift}'
end
