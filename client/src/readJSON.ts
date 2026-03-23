type ScoreRow = {
    score: number;
    players: string;
    date: string;
};

export async function readHighscores(): Promise<string> {
    try {
        const res = await fetch("/highscores.json");

        if (!res.ok) {
            return `<tr><td colspan="3">Erreur chargement</td></tr>`;
        }

        const data: ScoreRow[] = await res.json();

        if (data.length == 0) {
            return `<tr><td colspan="3">Aucun score</td></tr>`;
        }

        data.sort((a, b) => b.score - a.score);

        return data.map(row => `
            <tr>
                <td>${row.players.split("|").join(", ")}</td>
                <td>${row.score}</td>
                <td>${row.date}</td>
            </tr>
        `).join("");

    } catch (err) {
        console.error("Erreur fetch JSON:", err);
        return `<tr><td colspan="3">Erreur de chargement</td></tr>`;
    }
}