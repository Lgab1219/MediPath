import { createStaticNavigation, type StaticParamList } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Welcome from './src/components/Welcome';
import Home from './src/components/Home';
import Login from './src/components/Login';
import Register from './src/components/Register';
import Profile from './src/components/Profile';
import HospitalMap from './src/components/HospitalMap';
import FirstAid from './src/components/FirstAid';
import RouteScreen from './src/components/Route';
import Contacts from './src/components/Contacts';
import EditProfile from './src/components/EditProfile';
import ChangePassword from './src/components/ChangePassword';
import MedicalInfo from './src/components/MedicalInfo';
import Language from './src/components/Language';

function App() {
  return (
    <Navigation />
  );
}

const RootStack = createNativeStackNavigator({
  initialRouteName: 'Welcome',
  screens: {
    Welcome: Welcome,
    Home: Home,
    Register: Register,
    Login: Login,
    Profile: Profile,
    EditProfile,
    ChangePassword,
    MedicalInfo,
    Language,
    HospitalMap: HospitalMap,
    FirstAid: FirstAid,
    Route: RouteScreen,
    Contacts: Contacts,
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
