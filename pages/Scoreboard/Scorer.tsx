import ScorerManagement from "./ScorerManagement";
import AddDefenser from "./AddDefenser";
import { createNativeStackNavigator } from '@react-navigation/native-stack';

const Stack = createNativeStackNavigator();
function Scorer() {
    return (
        <>
            <Stack.Navigator>
                <Stack.Screen
                    name="Scorer"
                    component={ScorerManagement}
                    options={{ headerShown: false }}
                />
                <Stack.Screen
                    name="AddDefenser"
                    component={AddDefenser}
                    options={{
                        headerTitleStyle: {
                            fontSize: 14,
                        },
                        headerTitleAlign: 'center',
                        headerShadowVisible: false, 
                        animation:"slide_from_right"
                    }}
                />

            </Stack.Navigator>
        </>
    )
}



export default Scorer;