import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import React, { useState } from 'react';
import {
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { ALARM_SOUNDS, previewSound, stopPreview } from '../_services/soundService';

type Props = {
  visible: boolean;
  onClose: () => void;
  currentSound: string;
  currentVolume: number;
  onSave: (soundId: string, volume: number) => void;
};

export default function SoundSettingsModal({
  visible,
  onClose,
  currentSound,
  currentVolume,
  onSave,
}: Props) {
  const [selectedSound, setSelectedSound] = useState(currentSound);
  const [volume, setVolume] = useState(currentVolume);
  const [isPlayingPreview, setIsPlayingPreview] = useState<string | null>(null);

  const handlePreview = async (soundId: string) => {
    try {
      setIsPlayingPreview(soundId);
      await previewSound(soundId, volume);
      
      // Reset playing state after 2 seconds
      setTimeout(() => {
        setIsPlayingPreview(null);
      }, 2000);
    } catch (error) {
      Alert.alert('Error', 'Gagal memutar preview suara');
      setIsPlayingPreview(null);
    }
  };

  const handleSave = () => {
    onSave(selectedSound, volume);
    onClose();
  };

  const handleClose = async () => {
    await stopPreview();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>⚙️ Pengaturan Alarm</Text>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
              <Ionicons name="close" size={28} color="#6b7280" />
            </TouchableOpacity>
          </View>

          <ScrollView 
            style={styles.content} 
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={true}
            bounces={true}
            alwaysBounceVertical={true}
          >
            {/* Volume Control */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="volume-high" size={24} color="#6366f1" />
                <Text style={styles.sectionTitle}>Volume</Text>
              </View>
              
              <View style={styles.volumeContainer}>
                <Ionicons name="volume-low" size={20} color="#9ca3af" />
                <Slider
                  style={styles.slider}
                  minimumValue={0}
                  maximumValue={1}
                  value={volume}
                  onValueChange={setVolume}
                  minimumTrackTintColor="#6366f1"
                  maximumTrackTintColor="#e5e7eb"
                  thumbTintColor="#6366f1"
                />
                <Ionicons name="volume-high" size={20} color="#9ca3af" />
                <Text style={styles.volumeText}>{Math.round(volume * 100)}%</Text>
              </View>
            </View>

            {/* Sound Selection */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="musical-notes" size={24} color="#6366f1" />
                <Text style={styles.sectionTitle}>Pilih Suara Alarm</Text>
              </View>

              {ALARM_SOUNDS.map((sound) => (
                <TouchableOpacity
                  key={sound.id}
                  style={[
                    styles.soundItem,
                    selectedSound === sound.id && styles.soundItemSelected,
                  ]}
                  onPress={() => setSelectedSound(sound.id)}
                >
                  <View style={styles.soundInfo}>
                    <View style={styles.soundNameContainer}>
                      {selectedSound === sound.id && (
                        <Ionicons name="checkmark-circle" size={20} color="#6366f1" />
                      )}
                      <Text
                        style={[
                          styles.soundName,
                          selectedSound === sound.id && styles.soundNameSelected,
                        ]}
                      >
                        {sound.name}
                      </Text>
                    </View>
                    <Text style={styles.soundDescription}>{sound.description}</Text>
                  </View>

                  <TouchableOpacity
                    style={[
                      styles.previewButton,
                      isPlayingPreview === sound.id && styles.previewButtonPlaying,
                    ]}
                    onPress={() => handlePreview(sound.id)}
                    disabled={isPlayingPreview === sound.id}
                  >
                    <Ionicons
                      name={isPlayingPreview === sound.id ? 'stop' : 'play'}
                      size={20}
                      color={isPlayingPreview === sound.id ? '#ef4444' : '#6366f1'}
                    />
                  </TouchableOpacity>
                </TouchableOpacity>
              ))}
            </View>

            {/* Tips */}
            <View style={styles.tipsContainer}>
              <Ionicons name="information-circle" size={20} color="#6366f1" />
              <Text style={styles.tipsText}>
                Tap ikon play untuk mendengar preview suara dengan volume yang sudah diatur
              </Text>
            </View>
          </ScrollView>

          {/* Footer Buttons */}
          <View style={styles.footer}>
            <TouchableOpacity style={styles.cancelButton} onPress={handleClose}>
              <Text style={styles.cancelButtonText}>Batal</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <Ionicons name="checkmark" size={20} color="#fff" />
              <Text style={styles.saveButtonText}>Simpan</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    height: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  closeButton: {
    padding: 4,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 24,
  },
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#374151',
  },
  volumeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#f9fafb',
    padding: 12,
    borderRadius: 12,
  },
  slider: {
    flex: 1,
    height: 40,
  },
  volumeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6366f1',
    minWidth: 45,
    textAlign: 'right',
  },
  soundItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  soundItemSelected: {
    backgroundColor: '#eef2ff',
    borderColor: '#6366f1',
  },
  soundInfo: {
    flex: 1,
    marginRight: 12,
  },
  soundNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  soundName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  soundNameSelected: {
    color: '#6366f1',
  },
  soundDescription: {
    fontSize: 13,
    color: '#6b7280',
  },
  previewButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#eef2ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewButtonPlaying: {
    backgroundColor: '#fee2e2',
  },
  tipsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#eff6ff',
    padding: 10,
    borderRadius: 8,
    marginTop: 4,
  },
  tipsText: {
    flex: 1,
    fontSize: 12,
    color: '#3b82f6',
    lineHeight: 16,
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#6b7280',
  },
  saveButton: {
    flex: 1,
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#6366f1',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  saveButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
});
