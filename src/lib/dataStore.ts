import { StateLog, UserPersona, supabase } from './supabase';

const STORAGE_KEYS = {
  LOGS: 'stateup_logs',
  PERSONA: 'stateup_persona',
  ONBOARDED: 'stateup_onboarded'
};

class DataStore {
  private isOnline: boolean = !!supabase;

  async saveStateLog(log: Omit<StateLog, 'id'>): Promise<StateLog | null> {
    const logWithId: StateLog = {
      ...log,
      id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };

    if (this.isOnline) {
      try {
        const { data, error } = await supabase!
          .from('state_logs')
          .insert([log])
          .select()
          .single();
        
        if (error) throw error;
        return data;
      } catch (error) {
        console.error('Supabase save failed, falling back to local:', error);
      }
    }

    // Fallback to local storage
    const logs = this.getLocalLogs();
    logs.push(logWithId);
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
    return logWithId;
  }

  async updateStateLog(logId: string, updates: Partial<StateLog>): Promise<boolean> {
    if (this.isOnline) {
      try {
        const { error } = await supabase!
          .from('state_logs')
          .update(updates)
          .eq('id', logId);
        
        if (error) throw error;
        return true;
      } catch (error) {
        console.error('Supabase update failed, falling back to local:', error);
      }
    }

    // Fallback to local storage
    const logs = this.getLocalLogs();
    const index = logs.findIndex(log => log.id === logId);
    if (index !== -1) {
      logs[index] = { ...logs[index], ...updates };
      localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
      return true;
    }
    return false;
  }

  async getStateLogs(userId: string): Promise<StateLog[]> {
    if (this.isOnline) {
      try {
        const { data, error } = await supabase!
          .from('state_logs')
          .select('*')
          .eq('user_id', userId)
          .order('timestamp', { ascending: false });
        
        if (error) throw error;
        return data || [];
      } catch (error) {
        console.error('Supabase fetch failed, falling back to local:', error);
      }
    }

    // Fallback to local storage
    return this.getLocalLogs();
  }

  private getLocalLogs(): StateLog[] {
    try {
      const logs = localStorage.getItem(STORAGE_KEYS.LOGS);
      return logs ? JSON.parse(logs) : [];
    } catch {
      return [];
    }
  }

  async saveUserPersona(persona: Omit<UserPersona, 'id'>): Promise<void> {
    if (this.isOnline) {
      try {
        const { error } = await supabase!
          .from('user_personas')
          .upsert([persona]);
        
        if (error) throw error;
      } catch (error) {
        console.error('Supabase persona save failed, falling back to local:', error);
      }
    }

    // Always save to local storage
    localStorage.setItem(STORAGE_KEYS.PERSONA, JSON.stringify(persona));
  }

  async getUserPersona(userId: string): Promise<UserPersona | null> {
    if (this.isOnline) {
      try {
        const { data, error } = await supabase!
          .from('user_personas')
          .select('*')
          .eq('user_id', userId)
          .single();
        
        if (error && error.code !== 'PGRST116') throw error;
        if (data) return data;
      } catch (error) {
        console.error('Supabase persona fetch failed, falling back to local:', error);
      }
    }

    // Fallback to local storage
    try {
      const persona = localStorage.getItem(STORAGE_KEYS.PERSONA);
      return persona ? JSON.parse(persona) : null;
    } catch {
      return null;
    }
  }

  setOnboarded(): void {
    localStorage.setItem(STORAGE_KEYS.ONBOARDED, 'true');
  }

  isOnboarded(): boolean {
    return localStorage.getItem(STORAGE_KEYS.ONBOARDED) === 'true';
  }
}

export const dataStore = new DataStore();