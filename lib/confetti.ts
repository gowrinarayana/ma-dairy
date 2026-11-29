export async function triggerConfetti(opts?: { particleCount?: number; spread?: number; origin?: { y: number } }) {
  if (typeof window === 'undefined') return;
  try {
    const confettiModule = await import('canvas-confetti');
    const confetti = confettiModule.default || confettiModule;
    confetti(opts || { particleCount: 70, spread: 60, origin: { y: 0.7 } });
  } catch {
    // Graceful fallback if canvas is restricted
  }
}
