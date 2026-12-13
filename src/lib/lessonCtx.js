import { createContext, useContext } from 'react';

// Lets diagrams talk to the lesson player: play/replay controls on the
// canvas, and live metrics flowing up into the "What changed" list.
export const LessonCtx = createContext(null);
export const useLesson = () => useContext(LessonCtx);
