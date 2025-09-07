interface PiezaAjedrez {
    tipo: 'peon' | 'torre' | 'caballo' | 'alfil' | 'reina' | 'rey';
    color: 'blancas' | 'negras';
    seHaMovido: boolean;
}

interface Posicion {
    fila: number;
    columna: number;
}

interface Movimiento {
    fila: number;
    columna: number;
}

interface MovimientoJuego {
    desde: Posicion;
    hasta: Movimiento;
    pieza: string;
}

interface EntradaHistorialJuego {
    desde: Posicion;
    hasta: Posicion;
    pieza: string;
    color: string;
    capturada: PiezaAjedrez | null;
}

type ResultadoJuego = 'jaqueMate' | 'ahogado' | 'enCurso';
type ModoJuego = 'pvp' | 'pve';

interface EstadoJuegoAjedrez {
    tablero: (PiezaAjedrez | null)[][];
    jugadorActual: 'blancas' | 'negras';
    piezaSeleccionada: Posicion | null;
    movimientosValidos: Movimiento[];
    historialJuego: EntradaHistorialJuego[];
    juegoTerminado: boolean;
    nombreJugadorBlancas: string;
    nombreJugadorNegras: string;
    modoJuego: ModoJuego;
    esTurnoIA: boolean;
    fichasCapturadas: {
        blancas: PiezaAjedrez[];
        negras: PiezaAjedrez[];
    };
    colorJugadorHumano: 'blancas' | 'negras';
}

interface EvaluacionMovimientoIA {
    movimiento: MovimientoJuego;
    puntuacion: number;
}
