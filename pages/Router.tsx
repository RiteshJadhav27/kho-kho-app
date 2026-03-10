// pages/Router.tsx - CLEAN ROUTING
import React from 'react';
import { View } from 'react-native';
import { useMatch } from './Scoreboard/contexts/MatchContext';
import TossScreen from './Match/TossScreen';
import CreateMatchScreen from './Match/CreateMatchScreen';
import TeamSelectionScreen from './Match/TeamSelectionScreen';
import Scorer from './Scoreboard/Scorer';

export default function Router() {
  const { screen } = useMatch();

  const renderScreen = () => {
    switch (screen) {
      case 'createMatch':
        return <CreateMatchScreen />;
      case 'toss':
        return <TossScreen />;
      case 'teamSelection':
        return <TeamSelectionScreen />;
      case 'scorer':
      default:
        return <Scorer />;
    }
  };

  return <View className="flex-1">{renderScreen()}</View>;
}
