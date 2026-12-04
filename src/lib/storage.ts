type Validator<T> = (value: unknown) => value is T;

export function createStorage<T>(key: string, validate: Validator<T>) {
  return {
    read(): T | undefined {
      try {
        const saved = localStorage.getItem(key);
        const value: unknown = saved === null ? undefined : JSON.parse(saved);
        return validate(value) ? value : undefined;
      } catch {
        return;
      }
    },
    write(value: T): boolean {
      try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    },
    reset(): boolean {
      try {
        localStorage.removeItem(key);
        return true;
      } catch {
        return false;
      }
    },
    async importJson(file: File): Promise<T> {
      if (file.size > 256 * 1024) throw new Error("Choose a JSON backup smaller than 256 KB.");
      let value: unknown;
      try {
        value = JSON.parse(await file.text());
      } catch {
        throw new Error("That file is not valid JSON.");
      }
      if (!validate(value)) throw new Error("This backup isn’t compatible with this app.");
      return value;
    },
    exportJson(value: T, filename: string) {
      const url = URL.createObjectURL(new Blob([JSON.stringify(value, null, 2) + "\n"], { type: "application/json" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
    },
  };
}
