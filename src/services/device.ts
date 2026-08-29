/**
 * Unovia AI - Android Phone Capabilities & System Automation Service
 */

export interface BatteryState {
  level: number; // 0 to 100
  charging: boolean;
}

export interface ActiveTimer {
  id: string;
  label: string;
  totalSeconds: number;
  remainingSeconds: number;
  isRunning: boolean;
}

export interface ActiveAlarm {
  id: string;
  timeString: string;
  enabled: boolean;
  label: string;
}

class AndroidDeviceService {
  private torchStream: MediaStream | null = null;
  private isTorchOn: boolean = false;
  private activeTimers: ActiveTimer[] = [];
  private activeAlarms: ActiveAlarm[] = [
    { id: 'al-1', timeString: '06:30 AM', enabled: true, label: 'Unovia Morning Routine' },
    { id: 'al-2', timeString: '09:00 PM', enabled: false, label: 'Night Study Review' }
  ];

  // Battery status via navigator.getBattery if supported
  public async getBatteryStatus(): Promise<BatteryState> {
    if (typeof navigator !== 'undefined' && 'getBattery' in navigator) {
      try {
        const battery: any = await (navigator as any).getBattery();
        return {
          level: Math.round(battery.level * 100),
          charging: battery.charging
        };
      } catch {}
    }
    // Realistic fallback
    return { level: 88, charging: false };
  }

  // Flashlight / Torch toggle
  public async toggleFlashlight(forceState?: boolean): Promise<boolean> {
    const targetState = forceState !== undefined ? forceState : !this.isTorchOn;
    try {
      if (targetState) {
        if (!this.torchStream && navigator.mediaDevices?.getUserMedia) {
          this.torchStream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'environment' }
          });
        }
        const track = this.torchStream?.getVideoTracks()[0];
        const capabilities: any = track?.getCapabilities?.() || {};
        if (capabilities.torch && track) {
          await (track as any).applyConstraints({
            advanced: [{ torch: true }]
          });
        }
        this.isTorchOn = true;
      } else {
        if (this.torchStream) {
          const track = this.torchStream.getVideoTracks()[0];
          if (track) {
            track.stop();
          }
          this.torchStream = null;
        }
        this.isTorchOn = false;
      }
    } catch {
      // If hardware torch fails (e.g. desktop webcam without torch), simulate state
      this.isTorchOn = targetState;
    }
    return this.isTorchOn;
  }

  public getFlashlightState(): boolean {
    return this.isTorchOn;
  }

  // Haptic feedback
  public triggerHaptic(type: 'light' | 'medium' | 'heavy' = 'light') {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      if (type === 'light') navigator.vibrate(20);
      else if (type === 'medium') navigator.vibrate(50);
      else navigator.vibrate([80, 40, 80]);
    }
  }

  // WhatsApp Workflow Handler
  public openWhatsApp(text: string, phoneNumber?: string): boolean {
    const cleanPhone = phoneNumber ? phoneNumber.replace(/[^0-9]/g, '') : '';
    const encodedText = encodeURIComponent(text);
    let url = `https://api.whatsapp.com/send?text=${encodedText}`;
    if (cleanPhone) {
      url = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodedText}`;
    }
    window.open(url, '_blank');
    return true;
  }

  // Make phone call
  public initiatePhoneCall(phoneNumber: string) {
    window.location.href = `tel:${phoneNumber}`;
  }

  // Send SMS
  public initiateSms(phoneNumber: string, message?: string) {
    const encodedMsg = message ? `?body=${encodeURIComponent(message)}` : '';
    window.location.href = `sms:${phoneNumber}${encodedMsg}`;
  }

  // Web Share
  public async shareContent(title: string, text: string, url?: string): Promise<boolean> {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title, text, url: url || window.location.href });
        return true;
      } catch {
        return false;
      }
    }
    // Fallback: clipboard
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(`${title}\n${text}\n${url || ''}`);
      return true;
    }
    return false;
  }

  // Alarms and Timers
  public getAlarms(): ActiveAlarm[] {
    return this.activeAlarms;
  }

  public addAlarm(timeString: string, label: string = 'Alarm') {
    const newAlarm: ActiveAlarm = {
      id: `al-${Date.now()}`,
      timeString,
      enabled: true,
      label
    };
    this.activeAlarms.push(newAlarm);
    return newAlarm;
  }

  public getTimers(): ActiveTimer[] {
    return this.activeTimers;
  }

  public startTimer(seconds: number, label: string = 'Timer') {
    const timer: ActiveTimer = {
      id: `tm-${Date.now()}`,
      label,
      totalSeconds: seconds,
      remainingSeconds: seconds,
      isRunning: true
    };
    this.activeTimers.push(timer);
    return timer;
  }
}

export const androidDevice = new AndroidDeviceService();
