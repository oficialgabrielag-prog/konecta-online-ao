Pod::Spec.new do |s|
  s.name           = 'KonectaRuntime'
  s.version        = '1.0.0'
  s.summary        = 'KONECTA native runtime diagnostics'
  s.description    = 'Small Expo native module exposing device resource information.'
  s.author         = 'KONECTA'
  s.homepage       = 'https://konectaangola.online'
  s.license        = { :type => 'MIT' }
  s.platforms      = { :ios => '15.1' }
  s.source         = { :git => 'https://github.com/oficialgabrielag-prog/konecta-online-ao.git' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.swift_version  = '5.9'
  s.source_files   = '**/*.{h,m,mm,swift}'
end
