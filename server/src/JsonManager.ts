import {ensureFile} from 'fs-extra';
import {existsSync} from "node:fs";
import fs from "fs";
import type {HighScoreEntry} from "../../common/types.ts";

export class JsonManager {

    path: string;

    constructor(path: string) {
        this.path = path;
        this.ensureFileExists().then(() => console.log("File found"));
    }

    private loadEntries(): HighScoreEntry[] {
        try {
            if (!fs.existsSync(this.path)) return [];

            const rawContent = fs.readFileSync(this.path, 'utf8').trim();
            return rawContent ? JSON.parse(rawContent) : [];
        } catch (err) {
            console.error('Error reading high scores, returning empty list:', err);
            return [];
        }
    }

    private saveEntries(entries: HighScoreEntry[]): void {
        try {
            const data = JSON.stringify(entries, null, 2);
            fs.writeFileSync(this.path, data);
        } catch (err) {
            console.error('Failed to write to HighScore.json:', err);
        }
    }

    public saveHighScore(entry: HighScoreEntry): void {
        const content = this.loadEntries();
        content.push(entry);
        this.saveEntries(content);
        console.log("Score saved successfully.");
    }

    public filterHighScore(): void {
        const content = this.loadEntries();

        const top10 = content
            .sort((a, b) => b.score - a.score)
            .slice(0, 10);

        this.saveEntries(top10);
        console.log("High scores filtered to top 10.");
    }

    private async ensureFileExists(): Promise<void> {
        if (this.fileIsMissing()) {
            await this.createFile();
        }
    }

    private fileIsMissing(): boolean {
        return !existsSync(this.path);
    }

    private async createFile(): Promise<void> {
        await ensureFile(this.path);
    }
}