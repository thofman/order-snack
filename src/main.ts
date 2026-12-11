(() => {
    type Theme = "dark" | "light";

    interface Snack {
        readonly id: string;
        readonly name: string;
    }

    const SNACKS: readonly Snack[] = [
        {id: "frikandel", name: "Frikandel"},
        {id: "kroket", name: "Kroket"},
        {id: "kaassouffle", name: "Kaassoufflé"},
        {id: "mexicano", name: "Mexicano"},
        {id: "kipcorn", name: "Kipcorn"},
        {id: "kipnugget", name: "Kipnugget"},
        {id: "hamburger", name: "Hamburger"},
    ];

    const MAX_COUNT = 99;
    const COUNTS_KEY = "order-snack:counts";
    const THEME_KEY = "order-snack:theme";

    // localStorage can throw (blocked, private mode, quota); the app must keep working without it.
    const storage = {
        get: (key: string): string | null => {
            try {
                return localStorage.getItem(key);
            } catch {
                return null;
            }
        },
        set: (key: string, value: string): void => {
            try {
                localStorage.setItem(key, value);
            } catch {
                /* ignore: counts just won't persist */
            }
        },
        remove: (key: string): void => {
            try {
                localStorage.removeItem(key);
            } catch {
                /* ignore */
            }
        },
    };

    type Counts = Record<string, number>;

    const loadCounts = (): Counts => {
        try {
            const parsed: unknown = JSON.parse(storage.get(COUNTS_KEY) ?? "{}");
            if (typeof parsed !== "object" || parsed === null) return {};
            const stored = parsed as Record<string, unknown>;
            const counts: Counts = {};
            for (const {id} of SNACKS) {
                const value = stored[id];
                if (typeof value === "number" && Number.isInteger(value) && value > 0) {
                    counts[id] = Math.min(value, MAX_COUNT);
                }
            }
            return counts;
        } catch {
            return {};
        }
    };

    let counts = loadCounts();

    const saveCounts = (): void => storage.set(COUNTS_KEY, JSON.stringify(counts));

    const $ = <T extends HTMLElement>(selector: string): T => {
        const el = document.querySelector<T>(selector);
        if (!el) throw new Error(`Missing element: ${selector}`);
        return el;
    };

    const list = $<HTMLUListElement>("#snack-list");

    interface Row {
        readonly output: HTMLOutputElement;
        readonly minus: HTMLButtonElement;
        readonly plus: HTMLButtonElement;
    }

    const createButton = (id: string, delta: number, label: string, text: string): HTMLButtonElement => {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset["id"] = id;
        button.dataset["delta"] = String(delta);
        button.setAttribute("aria-label", label);
        button.textContent = text;
        return button;
    };

    // Build the list once; later updates change the existing nodes so focus and announcements are kept.
    const rows = new Map<string, Row>();

    for (const {id, name} of SNACKS) {
        const li = document.createElement("li");

        const title = document.createElement("span");
        title.textContent = name;

        const output = document.createElement("output");
        output.setAttribute("aria-live", "polite");

        const minus = createButton(id, -1, `Verlaag aantal ${name}`, "−");
        const plus = createButton(id, 1, `Verhoog aantal ${name}`, "+");

        const controls = document.createElement("div");
        controls.className = "controls";
        controls.append(minus, output, plus);

        li.append(title, controls);
        list.append(li);
        rows.set(id, {output, minus, plus});
    }

    const update = (): void => {
        for (const [id, {output, minus, plus}] of rows) {
            const count = counts[id] ?? 0;
            output.textContent = String(count);
            // A disabled button loses focus, so hand it to the "+" button first.
            if (count === 0 && document.activeElement === minus) plus.focus();
            minus.disabled = count === 0;
            plus.disabled = count >= MAX_COUNT;
        }
    };

    list.addEventListener("click", (event) => {
        const button = (event.target as Element).closest<HTMLButtonElement>("button[data-id]");
        if (!button) return;
        const {id, delta} = button.dataset;
        if (!id || !rows.has(id)) return;
        counts[id] = Math.min(MAX_COUNT, Math.max(0, (counts[id] ?? 0) + Number(delta)));
        update();
        saveCounts();
    });

    $("#reset").addEventListener("click", () => {
        storage.remove(COUNTS_KEY);
        counts = {};
        update();
    });

    // Theme: dark by default
    const themeButton = $<HTMLButtonElement>("#theme-toggle");

    const applyTheme = (theme: Theme): void => {
        document.documentElement.dataset["theme"] = theme;
        themeButton.textContent = theme === "dark" ? "☀️" : "🌙";
        themeButton.setAttribute(
            "aria-label",
            theme === "dark" ? "Schakel over naar lichte modus" : "Schakel over naar donkere modus",
        );
    };

    applyTheme(storage.get(THEME_KEY) === "light" ? "light" : "dark");

    themeButton.addEventListener("click", () => {
        const next: Theme = document.documentElement.dataset["theme"] === "dark" ? "light" : "dark";
        storage.set(THEME_KEY, next);
        applyTheme(next);
    });

    update();
})();
