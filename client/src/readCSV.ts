import fs from "fs";

type ScoreRow = {
    score: number;
    players: string;
    date: string;
};

export function readHighscores(): string {
    const filePath = "./client/public/highscores.csv";

    try {
        if (!fs.existsSync(filePath)) {
            return `<tr><td colspan="3">Aucun score</td></tr>`;
        }

        const data = fs.readFileSync(filePath, "utf-8");

        const lines = data.split("\n").filter(line => line.trim() !== "");

        if (lines.length <= 1) {
            return `<tr><td colspan="3">Aucun score</td></tr>`;
        }

        const rows = lines.slice(1); // skip header

        const parsed: ScoreRow[] = rows.map(line => {
            const [score, players, date] = line.split(",");
            return {
                score: parseInt(score, 10),
                players,
                date
            };
        });
        parsed.sort((a, b) => b.score - a.score);

        return parsed.map(row => {
            return `
                <tr>
                    <td>${row.players}</td>
                    <td>${row.score}</td>
                    <td>${row.date}</td>
                </tr>
            `;
        }).join("");

    } catch (err) {
        console.error("Erreur lecture CSV:", err);
        return `<tr><td colspan="3">Erreur de chargement</td></tr>`;
    }
}