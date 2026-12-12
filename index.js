import { registerRootComponent } from 'expo';
import { registerGlobals } from '@livekit/react-native';

// Initialize WebRTC globals before loading the application tree.
registerGlobals();
const AppModule = require('./App');
registerRootComponent(AppModule.default || AppModule);
