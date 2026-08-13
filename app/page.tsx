"use client";

import { useState } from "react";
import LandingPage from "@/components/LandingPage";
import CardForm from "@/components/CardForm";

export default function Home() {
  const [currentView, setCurrentView] = useState<'landing' | 'form'>('landing');

  const handleStartBuilding = () => {
    setCurrentView('form');
  };

  const handleBackToLanding = () => {
    setCurrentView('landing');
  };

  if (currentView === 'landing') {
    return <LandingPage onStartBuilding={handleStartBuilding} />;
  }

  if (currentView === 'form') {
    return <CardForm onBack={handleBackToLanding} />;
  }

  return null;
}