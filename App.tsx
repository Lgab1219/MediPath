import { createStaticNavigation, type StaticParamList } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Welcome from './src/components/Welcome';
import Home from './src/components/Home';
import Login from './src/components/Login';
import Register from './src/components/Register';
import Profile from './src/components/Profile';
import HospitalMap from './src/components/HospitalMap';
import FirstAid from './src/components/FirstAid';
import Contacts from './src/components/Contacts';
import BottomNav from './src/components/BottomNav';
import EditProfile from './src/components/EditProfile';
import ChangePassword from './src/components/ChangePassword';
import MedicalInfo from './src/components/MedicalInfo';
import Language from './src/components/Language';
import HospitalRouteInfo from './src/components/HospitalRouteInfo';

function App() {
  return (
    <Navigation />
  );
}


const MainTabs = createBottomTabNavigator({
  tabBar: (props) => <BottomNav {...props} />,
  screenOptions: { headerShown: false },
  screens: {
    Home: Home,
    Hospitals: HospitalMap,
    FirstAid: FirstAid,
    Contacts: Contacts,
  },
});

const SettingsTabs = createNativeStackNavigator({
  initialRouteName: 'Profile',
  screens: {
    Profile: Profile,
    EditProfile: EditProfile,
    ChangePassword: ChangePassword,
    MedicalInfo: MedicalInfo,
    Language: Language,
  },
  screenOptions: {
    headerShown: false,
  },
})

const RootStack = createNativeStackNavigator({
  initialRouteName: 'Welcome',
  screens: {
    Welcome: Welcome,
    Register: Register,
    Login: Login,
    Profile: Profile,
    Main: MainTabs,
    Settings: SettingsTabs,
    HospitalRouteInfo: HospitalRouteInfo,
  },
  screenOptions: {
    headerShown: false,
  },
});

// Initialize a type for the navigation stack, to know which screens are available in the navigation and what parameters they accept.
type RootStackParamList = StaticParamList<typeof RootStack>;

// Declare the navigation stack type globally, so that it can be used in any component without having to import it.
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}

const Navigation = createStaticNavigation(RootStack);


export default App;
