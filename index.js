/**
 * @format
 */

import './global.css';
import { AppRegistry, LogBox } from 'react-native';
import App from './src/App';
import { name as appName } from './app.json';

// NativeWind touches ImageBackground on startup, which React Native 0.88
// reports as deprecated. Harmless, so the dev warning is hidden.
LogBox.ignoreLogs(['ImageBackground is deprecated']);

AppRegistry.registerComponent(appName, () => App);
