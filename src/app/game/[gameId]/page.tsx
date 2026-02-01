import { redirect } from 'next/navigation';

const GAME_NAME_MAP: Record<string, string> = {
    delta: '三角洲行动',
    darkzone: '暗区突围',
    cod: '使命召唤',
    valorant: '无畏契约',
    cfhd: 'CFHD',
    pubg: '绝地求生'
};

type GamePageProps = {
    params: {
        gameId: string;
    };
};

export default function GamePage({ params }: GamePageProps) {
    const raw = params.gameId;
    const gameName = GAME_NAME_MAP[raw] ?? decodeURIComponent(raw);
    redirect(`/search?q=${encodeURIComponent(gameName)}`);
}
