import { StatusBar } from 'expo-status-bar'
import { useEffect, useRef, useState } from 'react'
import {
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native'

type Lap = {
  id: number
  elapsedMs: number
}

const pad2 = (value: number) => value.toString().padStart(2, '0')

const formatTime = (elapsedMs: number) => {
  const totalCentiseconds = Math.floor(elapsedMs / 10)
  const centiseconds = totalCentiseconds % 100
  const totalSeconds = Math.floor(totalCentiseconds / 100)
  const seconds = totalSeconds % 60
  const totalMinutes = Math.floor(totalSeconds / 60)
  const minutes = totalMinutes % 60
  const hours = Math.floor(totalMinutes / 60)

  if (hours > 0) {
    return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}.${pad2(centiseconds)}`
  }

  return `${pad2(minutes)}:${pad2(seconds)}.${pad2(centiseconds)}`
}

type ActionButtonProps = {
  label: string
  disabled?: boolean
  onPress: () => void
}

const ActionButton = ({ label, disabled, onPress }: ActionButtonProps) => (
  <Pressable
    disabled={disabled}
    onPress={onPress}
    style={({ pressed }) => [
      styles.button,
      disabled && styles.buttonDisabled,
      pressed && !disabled && styles.buttonPressed,
    ]}
  >
    <Text style={styles.buttonText}>{label}</Text>
  </Pressable>
)

export default function App() {
  const [elapsedMs, setElapsedMs] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [laps, setLaps] = useState<Lap[]>([])
  const lastTickRef = useRef<number | null>(null)
  const nextLapIdRef = useRef(1)

  useEffect(() => {
    if (!isRunning) {
      lastTickRef.current = null
      return
    }

    lastTickRef.current = Date.now()

    const intervalId = setInterval(() => {
      const now = Date.now()
      const previous = lastTickRef.current ?? now
      const delta = now - previous
      setElapsedMs((current) => current + delta)
      lastTickRef.current = now
    }, 10)

    return () => clearInterval(intervalId)
  }, [isRunning])

  const handleStart = () => {
    setIsRunning(true)
  }

  const handlePause = () => {
    setIsRunning(false)
  }

  const handleStop = () => {
    setIsRunning(false)
    setElapsedMs(0)
  }

  const handleResetToZero = () => {
    setElapsedMs(0)
    if (isRunning) {
      lastTickRef.current = Date.now()
    }
  }

  const handleAddLap = () => {
    setLaps((current) => [{ id: nextLapIdRef.current++, elapsedMs }, ...current])
  }

  const handleRemoveLap = (lapId: number) => {
    setLaps((current) => current.filter((lap) => lap.id !== lapId))
  }

  const handleClearLaps = () => {
    setLaps([])
  }

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="dark" />
      <View style={styles.card}>
        <Text style={styles.eyebrow}>Stopwatch</Text>
        <Text style={styles.timer}>{formatTime(elapsedMs)}</Text>
        <Text style={styles.status}>{isRunning ? 'Running' : 'Not running'}</Text>

        <View style={styles.controls}>
          <ActionButton label="Start" onPress={handleStart} disabled={isRunning} />
          <ActionButton label="Pause" onPress={handlePause} disabled={!isRunning} />
          <ActionButton
            label="Stop"
            onPress={handleStop}
            disabled={!isRunning && elapsedMs === 0}
          />
          <ActionButton
            label="Set To 0 Sec"
            onPress={handleResetToZero}
            disabled={elapsedMs === 0}
          />
          <ActionButton label="Add Lap" onPress={handleAddLap} disabled={elapsedMs === 0} />
          <ActionButton
            label="Remove All Laps"
            onPress={handleClearLaps}
            disabled={laps.length === 0}
          />
        </View>

        <View style={styles.lapSection}>
          <View style={styles.lapHeader}>
            <Text style={styles.lapTitle}>Laps</Text>
            <Text style={styles.lapCount}>{laps.length}</Text>
          </View>

          {laps.length === 0 ? (
            <Text style={styles.emptyState}>No laps yet.</Text>
          ) : (
            <FlatList
              data={laps}
              keyExtractor={(item) => item.id.toString()}
              contentContainerStyle={styles.lapList}
              renderItem={({ item, index }) => (
                <View style={styles.lapItem}>
                  <Text style={styles.lapLabel}>Lap {laps.length - index}</Text>
                  <Text style={styles.lapTime}>{formatTime(item.elapsedMs)}</Text>
                  <Pressable
                    onPress={() => handleRemoveLap(item.id)}
                    style={({ pressed }) => [
                      styles.removeButton,
                      pressed && styles.buttonPressed,
                    ]}
                  >
                    <Text style={styles.removeButtonText}>Remove</Text>
                  </Pressable>
                </View>
              )}
            />
          )}
        </View>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#efe6d4',
    justifyContent: 'center',
    padding: 16,
  },
  card: {
    backgroundColor: '#fdf8ee',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#dcc8a2',
    padding: 16,
    maxHeight: '95%',
  },
  eyebrow: {
    fontSize: 12,
    color: '#7a6240',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  timer: {
    fontSize: 44,
    lineHeight: 52,
    color: '#2f2416',
    fontVariant: ['tabular-nums'],
    marginBottom: 4,
  },
  status: {
    color: '#5f4c2f',
    marginBottom: 14,
  },
  controls: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  button: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#9b835d',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  buttonText: {
    color: '#2f2416',
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.45,
  },
  buttonPressed: {
    transform: [{ scale: 0.98 }],
  },
  lapSection: {
    borderTopWidth: 1,
    borderTopColor: '#decfab',
    paddingTop: 12,
    flexShrink: 1,
  },
  lapHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  lapTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#3a2b15',
  },
  lapCount: {
    minWidth: 28,
    textAlign: 'center',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
    backgroundColor: '#e9dac0',
    color: '#4d3b21',
    overflow: 'hidden',
    fontWeight: '700',
  },
  emptyState: {
    color: '#7f6b4d',
  },
  lapList: {
    gap: 8,
    paddingBottom: 4,
  },
  lapItem: {
    borderWidth: 1,
    borderColor: '#e1d1ae',
    borderRadius: 10,
    padding: 10,
    backgroundColor: '#fffdf9',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  lapLabel: {
    color: '#6f5a39',
    flex: 1,
  },
  lapTime: {
    color: '#2f2416',
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
  },
  removeButton: {
    borderWidth: 1,
    borderColor: '#b86962',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#fff',
  },
  removeButtonText: {
    color: '#6f241d',
    fontWeight: '600',
  },
})
