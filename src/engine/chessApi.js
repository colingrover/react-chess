import { Piece } from "../logic/piece.js";

const CHESS_API_URL = 'https://chess-api.com/v1';

export const ENGINE_PROMOTION_TYPES = Object.freeze(new Map([
    ['q', Piece.Type.QUEEN],
    ['r', Piece.Type.ROOK],
    ['b', Piece.Type.BISHOP],
    ['n', Piece.Type.KNIGHT]
]));

export async function getChessAnalysis(fen, timeoutMs = 7000) {
    const controller = new AbortController();
    const timeoutSignal = AbortSignal.timeout(timeoutMs);

    try {
        const response = await fetch(CHESS_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ fen }),
            signal: timeoutSignal,
        });

        if (!response.ok) {
            throw new Error(`Chess API request failed (${response.status}).`);
        }

        const result = await response.json();

        if (!result || typeof result !== 'object') {
            throw new Error('Chess API returned an invalid response.');
        }

        if (result.type === 'error') {
            throw new Error(`Chess API request failed (${result.text}).`);
        }

        return result;
    } catch (error) {
        if (error?.name === 'TimeoutError') {
            throw new Error(`Chess API request timed out after ${timeoutMs} ms.`);
        }
        throw error;
    }
}