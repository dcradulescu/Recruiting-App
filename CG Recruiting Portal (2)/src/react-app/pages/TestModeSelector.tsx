import { ApplicationModeSelector } from '@/react-app/components/ApplicationModeSelector';

export default function TestModeSelector() {
  return (
    <ApplicationModeSelector 
      onSelectMode={(mode) => console.log('Selected mode:', mode)} 
    />
  );
}
