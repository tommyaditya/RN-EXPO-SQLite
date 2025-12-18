import { Audio } from 'expo-av';

export type AlarmSound = {
  id: string;
  name: string;
  file: any; // require() reference
  description: string;
};

// Preset alarm sounds with custom audio files
export const ALARM_SOUNDS: AlarmSound[] = [
  {
    id: 'default',
    name: 'Default',
    file: null, // System default sound
    description: 'Suara notifikasi default sistem'
  },
  {
    id: 'good-morning',
    name: 'Good Morning',
    file: require('../../assets/sounds/Good Morning Alarm Tone.mp3'),
    description: 'Alarm pagi yang menyegarkan'
  },
  {
    id: 'motivational',
    name: 'Motivational',
    file: require('../../assets/sounds/Motivational Alarm.mp3'),
    description: 'Suara motivasi untuk memulai hari'
  },
  {
    id: 'next',
    name: 'Next',
    file: require('../../assets/sounds/Next.mp3'),
    description: 'Suara singkat dan to the point'
  },
  {
    id: 'brook-laugh',
    name: 'Brook Laugh',
    file: require('../../assets/sounds/One Piece - Brook Laugh.mp3'),
    description: 'Yohohoho! Alarm ceria dari Brook'
  }
];

let currentSound: Audio.Sound | null = null;

/**
 * Preview alarm sound
 */
export async function previewSound(soundId: string, volume: number = 1.0): Promise<void> {
  try {
    // Stop any currently playing sound
    if (currentSound) {
      await currentSound.stopAsync();
      await currentSound.unloadAsync();
      currentSound = null;
    }

    // Set audio mode
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      shouldDuckAndroid: true,
    });

    // Find the sound by ID
    const soundData = ALARM_SOUNDS.find(s => s.id === soundId);
    
    if (!soundData) {
      console.warn('Sound not found:', soundId);
      return;
    }

    // Load and play the sound
    if (soundData.file) {
      // Use local audio file
      const { sound } = await Audio.Sound.createAsync(
        soundData.file,
        { 
          volume,
          shouldPlay: true,
          isLooping: false,
        }
      );
      currentSound = sound;
    } else {
      // For default, just use system notification sound (no preview needed)
      console.log('Using system default sound - no preview available');
      return;
    }

    // Auto-stop after 3 seconds
    setTimeout(async () => {
      if (currentSound) {
        await currentSound.stopAsync();
        await currentSound.unloadAsync();
        currentSound = null;
      }
    }, 3000);

  } catch (error) {
    console.error('Error previewing sound:', error);
    // Silently fail for preview - not critical
  }
}

/**
 * Stop currently playing preview
 */
export async function stopPreview(): Promise<void> {
  try {
    if (currentSound) {
      await currentSound.stopAsync();
      await currentSound.unloadAsync();
      currentSound = null;
    }
  } catch (error) {
    console.error('Error stopping preview:', error);
  }
}

/**
 * Get sound name by ID
 */
export function getSoundName(soundId: string): string {
  const sound = ALARM_SOUNDS.find(s => s.id === soundId);
  return sound?.name || 'Default';
}

/**
 * Get sound file path for notifications
 * Returns the file name without extension for Android notification channel
 */
export function getSoundFile(soundId: string): string | null {
  const sound = ALARM_SOUNDS.find(s => s.id === soundId);
  
  if (!sound || !sound.file) {
    return null; // Use system default
  }
  
  // Extract filename without extension for notification sound
  // Android expects just the filename without .mp3 extension
  const soundMap: { [key: string]: string } = {
    'good-morning': 'good_morning_alarm_tone',
    'motivational': 'motivational_alarm',
    'next': 'next',
    'brook-laugh': 'one_piece_brook_laugh'
  };
  
  return soundMap[soundId] || null;
}
