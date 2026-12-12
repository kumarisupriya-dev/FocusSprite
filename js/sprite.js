const STAGES = [
    {minBlocks: 0, label: 'Stage 1: Seedling'},
    {minBlocks:1, label: 'Stage 2: Young Sprout'},
    {minBlocks: 3, label: 'Stage 3: Budding Bonsai'},
    {minBlocks: 5, label: 'Stage 4: Full Blossom'}
];
const MOOD_MESSAGES = {
    resting: 'Kiri is resting quietly at your desk.',
    focusing: 'Kiri is studying quietly right beside you.',
    break: 'Time for tea. Roll your shoulders and rest your eyes.',
    celebrating: 'Focus block complete. Log your win or stretch a moment.'
};
export class SpriteCompanion {
    constructor() {
        this.canvasEl = document.getElementById('sprite-canvas');
        this.badgeEl = document.getElementById('stage-badge');
        this.statusEl = document.getElementById('sprite-status');
        this.mood = 'resting';
        this.sessionsToday = 0;
    }
    getStageIndex(sessions) {
        let index = 0;
        STAGES.forEach((stage, i) => {
            if (sessions >= stage.minBlocks) {
                index = i;
            }
        });
        return index;
    }
    getFaceSvg(mood) {
        if (mood === 'focusing') {
            return `
            <circle cx="30" cy="40" r="2.2" fill="var(--text-ink)"/>
            <circle cx="42" cy="40" r="2.2" fill="var(--text-ink)"/>
            <path d="M27 36.5 L32 37.5" stroke="var(--text-ink)" stroke-width="1.4" stroke-linecap="round"/>
            <path d="M45 36.5 L40 37.5" stroke="var(--text-ink)" stroke-width="1.4" stroke-linecap="round"/>
            <path d="M33.5 44.5 Q36 46 38.5 44.5" fill="none" stroke="var(--text-ink)" stroke-width="1.5" stroke-linecap="round"/>
            <circle cx="30" cy="40" r="4.3" fill="none" stroke="var(--color-indigo)" stroke-width="1.1" opacity="0.8"/>
            <circle cx="42" cy="40" r="4.3" fill="none" stroke="var(--color-indigo)" stroke-width="1.1" opacity="0.8"/>
            <line x1="34.3" y1="40" x2="37.7" y2="40" stroke="var(--color-indigo)" stroke-width="1.1" opacity="0.8"/>
        `;
        }
        if (mood === 'break') {
            return `
            <path d="M27.5 40 Q30 37.5 32.5 40" fill="none" stroke="var(--text-ink)" stroke-width="1.7" stroke-linecap="round"/>
            <path d="M39.5 40 Q42 37.5 44.5 40" fill="none" stroke="var(--text-ink)" stroke-width="1.7" stroke-linecap="round"/>
            <path d="M33.5 44 Q36 46.5 38.5 44" fill="none" stroke="var(--text-ink)" stroke-width="1.5" stroke-linecap="round"/>
            <circle cx="26.5" cy="43" r="2.2" fill="var(--color-clay)" opacity="0.45"/>
            <circle cx="45.5" cy="43" r="2.2" fill="var(--color-clay)" opacity="0.45"/>
        `;
        }
        if (mood === 'celebrating') {
            return `
            <path d="M27.5 40.5 Q30 36.5 32.5 40.5" fill="none" stroke="var(--text-ink)" stroke-width="1.8" stroke-linecap="round"/>
            <path d="M39.5 40.5 Q42 36.5 44.5 40.5" fill="none" stroke="var(--text-ink)" stroke-width="1.8" stroke-linecap="round"/>
            <path d="M32.5 43.5 Q36 48 39.5 43.5 Z" fill="var(--color-clay)"/>
            <path d="M12 22 L13.5 25 L16.5 26.5 L13.5 28 L12 31 L10.5 28 L7.5 26.5 L10.5 25 Z" fill="var(--color-clay)" opacity="0.85"/>
            <path d="M59 18 L60.2 20.5 L62.7 21.7 L60.2 22.9 L59 25.4 L57.8 22.9 L55.3 21.7 L57.8 20.5 Z" fill="var(--color-sage)" opacity="0.9"/>
        `;
        }
        return `
        <circle cx="30" cy="40" r="2" fill="var(--text-ink)"/>
        <circle cx="42" cy="40" r="2" fill="var(--text-ink)"/>
        <path d="M34 44.5 Q36 46 38 44.5" fill="none" stroke="var(--text-ink)" stroke-width="1.5" stroke-linecap="round"/>
        <circle cx="26.5" cy="42.5" r="2" fill="var(--color-clay)" opacity="0.3"/>
        <circle cx="45.5" cy="42.5" r="2" fill="var(--color-clay)" opacity="0.3"/>
        `;
    }
    getPlanStageSvg(stageIndex) {
        if (stageIndex === 0) {
            return `
            <path d="M36 27 L36 18" stroke="var(--color-sage)" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M36 20 C36 15, 42 13, 44 16 C42 20, 38 20, 36 20 Z" fill="var(--color-sage)"/>
        `;
        }
        if (stageIndex === 1) {
            return `
            <path d="M36 27 L36 14" stroke="var(--color-sage)" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M36 18 C36 12, 44 10, 47 14 C44 19, 39 19, 36 18 Z" fill="var(--color-sage)"/>
            <path d="M36 21 C36 16, 28 14, 25 18 C28 22, 33 22, 36 21 Z" fill="var(--color-sage)" opacity="0.85"/>
        `;
        }
        if (stageIndex === 2) {
            return `
            <path d="M36 27 Q35 18 36 11" fill="none" stroke="var(--color-sage)" stroke-width="2.4" stroke-linecap="round"/>
            <path d="M36 19 C36 13, 45 11, 48 15 C45 20, 39 20, 36 19 Z" fill="var(--color-sage)"/>
            <path d="M36 22 C36 16, 27 14, 24 18 C27 23, 33 23, 36 22 Z" fill="var(--color-sage)" opacity="0.85"/>
            <circle cx="36" cy="9.5" r="3.4" fill="var(--color-clay)"/>
        `;
        }
        return `
        <path d="M36 27 Q35 18 36 11" fill="none" stroke="var(--color-sage)" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M36 20 C36 14, 46 12, 49 16 C46 21, 39 21, 36 20 Z" fill="var(--color-sage)"/>
        <path d="M36 22 C36 16, 26 14, 23 18 C26 23, 33 23, 36 22 Z" fill="var(--color-sage)" opacity="0.88"/>
        <circle cx="36" cy="8" r="2.8" fill="var(--color-clay)"/>
        <circle cx="32" cy="10.5" r="2.5" fill="var(--bg-card)" stroke="var(--color-clay)" stroke-width="1.2"/>
        <circle cx="40" cy="10.5" r="2.5" fill="var(--bg-card)" stroke="var(--color-clay)" stroke-width="1.2"/>
        <circle cx="36" cy="12" r="2.3" fill="var(--bg-card)" stroke="var(--color-clay)" stroke-width="1.2"/>
        `;
    }
    render (mood = this.mood, sessionsToday = this.sessionsToday, customMessage = null) {
        this.mood = mood;
        this.sessionsToday = sessionsToday;
        const stageIndex = this.getStageIndex(sessionsToday);
        const stageInfo = STAGES[stageIndex];
        if (this.canvasEl) {
            this.canvasEl.className = `sprite-canvas mood-${mood}`;
            this.canvasEl.innerHTML = `
            <svg viewBox="0 0 72 72" aria-label="Kiri Desk Companion">
            ${this.getPlanStageSvg(stageIndex)}
            <ellipse cx="36" cy="40" rx="15.5" ry="13.5" fill="var(--bg-card)" stroke="var(--border-strong)" stroke-width="1.8"/>
            ${this.getFaceSvg(mood)}
            <path d="M21 51 L51 51 L47 65 C46.6 66.5 45.3 67.5 43.8 67.5 L28.2 67.5 C26.7 67.5 25.4 66.5 25 65 Z" fill="var(--color-clay)" opacity="0.92"/>
            <rect x="19" y="48.5" width="34" height="4.5" rx="2" fill="var(--color-clay)"/>
        </svg>
        `;
        }
        if (this.badgeEl) {
            this.badgeEl.textContent = stageInfo.label;
        }
        if (this.statusEl) {
            this.statusEl.textContent = customMessage || MOOD_MESSAGES[mood] || MOOD_MESSAGES.resting;
        }
    }
}