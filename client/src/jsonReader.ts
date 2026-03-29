import type {HighScoreEntry} from "../../common/types.ts";

export async function readHighscores(): Promise<string> {
    try {
        const res = await fetch("highscores.json");

        if (!res.ok) {
            return `<tr><td colspan="3">Aucun highscore enregistré</td></tr>`;
        }

        let data: HighScoreEntry[] = await res.json();

        if (data.length == 0) {
            return `<tr><td colspan="3">Aucun score</td></tr>`;
        }

        data = data.sort((a, b) => b.score - a.score)
            .slice(0, 10);

        return data.map(row => `
            <tr>
                <td>${row.pseudos.split("|").join(", ")}</td>
                <td>${row.score}</td>
                <td>${row.date}</td>
            </tr>
        `).join("");

    } catch (err) {
        console.error("Erreur fetch JSON:", err);
        return `<tr><td colspan="3">Aucun highscore trouvé</td></tr>`;
    }
}