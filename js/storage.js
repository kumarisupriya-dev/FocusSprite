const STORAGE_KEY = 'focussprite_state';

function getLocalDateKey(date =  new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}
function getYesterdayKey() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return getLocalDateKey(d);
}
const DEFAULT_STATE = {
    date: getLocalDateKey(),
    lastActiveDate: null,
    sessionsToday: 0,
    minutesToday: 0,
    streak: 0,
    currentTask: '',
    wins: []
};
class DeskStorage {
    load() {
        let data = {...DEFAULT_STATE, date: getLocalDateKey(), wins: []};
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                data = {...data, ...JSON.parse(raw)};
            }
        } catch (e) {}
            return this.rolloverIfNeeded(data);
        }
        rolloverIfNeeded(data) {
            const today = getLocalDateKey();
            const yesterday = getYesterdayKey();
            if (data.date !== today) {
                data.date = today;
                data.sessionsToday = 0;
                data.minutesToday = 0;
                data.wins = [];
            }
            if (data.lastActiveDate && data.lastActiveDate !== today && data.lastActiveDate !== yesterday) {
                data.streak = 0;
            }
            this.save(data);
            return data;
        }
        save(data) {
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (e) {}
    }
    recordFocusSession(minutes) {
        const data = this.load();
        const today = getLocalDateKey();
        const yesterday = getYesterdayKey();
        if (data.lastActiveDate !== today) {
            data.streak = data.lastActiveDate === yesterday ? data.streak + 1 : 1;
            data.lastActiveDate = today;
        }
        data.sessionsToday += 1;
        data.minutesToday += minutes;
        this.save(data);
        return data;
    }
    setCurrentTask(task) {
        const data = this.load();
        data.currentTask = task;
        this.save(data);
    }
    addWin(text) {
        const clean = text.trim();
        if (!clean) return this.load();
        const data = this.load();
        data.wins.unshift({
            text: clean,
            time: new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})
        });
        this.save(data);
        return data;
    }
}
export const storage = new DeskStorage();