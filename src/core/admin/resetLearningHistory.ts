import { mathDb } from '../db/isolatedDb';
import { useMathGameStore } from '../state/useMathGameStore';

export async function resetLearningHistory(): Promise<{ success: boolean; message: string }> {
  try {
    // 1. Clear IndexedDB local storage tables
    await mathDb.completedProblems.clear();
    await mathDb.completedWorksheets.clear();
    await mathDb.userProgress.clear();
    await mathDb.cognitiveEvents.clear();
    await mathDb.studentMisconceptions.clear();
    await mathDb.fluencyMatrix.clear();

    // Reset badges to locked state
    await mathDb.badges.toCollection().modify({ unlockedAt: null });

    // 2. Reset Zustand store memory state
    useMathGameStore.setState({
      sessionStars: 0,
      streak: 0,
      currentLevel: 1,
      isComplete: false,
      feedbackMessage: null
    });

    // 3. Clear localStorage items
    try {
      localStorage.removeItem('pensei_user');
      localStorage.removeItem('pensei_math_placement');
      localStorage.removeItem('pensei_recent_remediations');
    } catch {}

    // 4. Reset Backend MySQL telemetry tables (if server is reachable)
    try {
      const response = await fetch('http://localhost:3001/api/admin/reset-learning-history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      if (!response.ok) {
        console.warn('Backend reset returned non-OK status:', response.status);
      }
    } catch (serverErr) {
      console.warn('Could not reach backend for history reset (offline mode):', serverErr);
    }

    return { success: true, message: 'เคลียร์ประวัติการเรียนสำเร็จแล้ว' };
  } catch (err: any) {
    console.error('Failed to reset learning history:', err);
    return { success: false, message: err.message || 'เกิดข้อผิดพลาดในการเคลียร์ข้อมูล' };
  }
}
