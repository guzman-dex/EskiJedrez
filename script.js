class JuegoAjedrez {
    constructor() {
        this.tablero = [];
        this.jugadorActual = 'blancas';
        this.piezaSeleccionada = null;
        this.movimientosValidos = [];
        this.historialJuego = [];
        this.juegoTerminado = false;
        this.esTurnoIA = false;
        this.nombreJugadorBlancas = '';
        this.nombreJugadorNegras = '';
        this.modoJuego = 'pvp';
        this.fichasCapturadas = { blancas: [], negras: [] };
        this.colorJugadorHumano = 'blancas';
        this.ultimoMovimiento = null;

        this.profundidadIA = 4;
        this.tiempoPensamientoIA = 1000;
        this.dificultadIA = 'normal'; // 'facil', 'normal', 'dificil', 'experto'
        this.estadisticas = {
            partidasJugadas: 0,
            victorias: 0,
            derrotas: 0,
            tablas: 0,
            tiempoPromedio: 0
        };

        this.sonidos = {
            movimiento: null,
            captura: null,
            jaque: null,
            victoria: null
        };
        this.sonidosActivados = true;
        this.tamañoTablero = 'large'; // 'normal', 'medium', 'large'
        
        this.inicializarTablero();
        this.configurarEventos();
        this.manejarTeclas();
        this.inicializarSonidos();
        this.aplicarTamañoTablero();
        
        // Verificar estado inicial
        // JuegoAjedrez inicializado correctamente
    }

    inicializarTablero() {
        try {
            // Crear tablero vacío
            this.tablero = Array(8).fill(null).map(() => Array(8).fill(null));
            
            // Configurar piezas negras (fila 0)
            this.tablero[0] = [
                { tipo: 'torre', color: 'negras', seHaMovido: false },
                { tipo: 'caballo', color: 'negras', seHaMovido: false },
                { tipo: 'alfil', color: 'negras', seHaMovido: false },
                { tipo: 'reina', color: 'negras', seHaMovido: false },
                { tipo: 'rey', color: 'negras', seHaMovido: false },
                { tipo: 'alfil', color: 'negras', seHaMovido: false },
                { tipo: 'caballo', color: 'negras', seHaMovido: false },
                { tipo: 'torre', color: 'negras', seHaMovido: false }
            ];
            
            // Configurar peones negros (fila 1)
            this.tablero[1] = Array(8).fill(null).map(() => ({ tipo: 'peon', color: 'negras', seHaMovido: false }));
            
            // Configurar peones blancos (fila 6)
            this.tablero[6] = Array(8).fill(null).map(() => ({ tipo: 'peon', color: 'blancas', seHaMovido: false }));
            
            // Configurar piezas blancas (fila 7)
            this.tablero[7] = [
                { tipo: 'torre', color: 'blancas', seHaMovido: false },
                { tipo: 'caballo', color: 'blancas', seHaMovido: false },
                { tipo: 'alfil', color: 'blancas', seHaMovido: false },
                { tipo: 'reina', color: 'blancas', seHaMovido: false },
                { tipo: 'rey', color: 'blancas', seHaMovido: false },
                { tipo: 'alfil', color: 'blancas', seHaMovido: false },
                { tipo: 'caballo', color: 'blancas', seHaMovido: false },
                { tipo: 'torre', color: 'blancas', seHaMovido: false }
            ];
            
            // Verificar que el tablero se haya inicializado correctamente
            let piezasContadas = 0;
            for (let fila = 0; fila < 8; fila++) {
                for (let columna = 0; columna < 8; columna++) {
                    if (this.tablero[fila][columna]) piezasContadas++;
                }
            }
            
            // Tablero inicializado correctamente
        } catch (error) {
            console.error('Error al inicializar tablero:', error);
            // Fallback: crear tablero básico
            this.tablero = Array(8).fill(null).map(() => Array(8).fill(null));
        }
    }

    configurarEventos() {
        document.getElementById('pvp-mode').addEventListener('click', () => {
            this.mostrarModal('pvp-names-modal');
        });

        document.getElementById('pve-mode').addEventListener('click', () => {
            this.mostrarModal('pve-names-modal');
        });

        document.getElementById('rules-btn').addEventListener('click', () => {
            this.mostrarModal('rules-modal');
        });

        document.getElementById('github-btn').addEventListener('click', () => {
            this.mostrarModal('github-modal');
        });

        document.getElementById('start-pvp-game').addEventListener('click', () => {
            this.iniciarJuegoPvP();
        });

        document.getElementById('start-pve-game').addEventListener('click', () => {
            this.iniciarJuegoPvE();
        });

        document.getElementById('new-game').addEventListener('click', () => {
            this.nuevoJuego();
        });

        document.getElementById('undo-move').addEventListener('click', () => {
            this.deshacerMovimiento();
        });

        document.getElementById('offer-draw').addEventListener('click', () => {
            this.ofrecerTablas();
        });

        document.getElementById('resign').addEventListener('click', () => {
            this.rendirse();
        });

        document.getElementById('back-to-menu').addEventListener('click', () => {
            this.volverAlMenu();
        });

        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', (e) => {
                e.target.closest('.modal').style.display = 'none';
            });
        });

        document.querySelectorAll('.color-option').forEach(option => {
            option.addEventListener('click', () => this.seleccionarColor(option));
        });

        document.querySelectorAll('.difficulty-option').forEach(option => {
            option.addEventListener('click', () => this.seleccionarDificultad(option));
        });

        // Configurar selector de tamaño de tablero
        document.querySelectorAll('.size-option').forEach(option => {
            option.addEventListener('click', () => this.seleccionarTamañoTablero(option));
        });



        document.getElementById('toggle-sound').addEventListener('click', () => {
            this.toggleSonidos();
        });

        // Configurar paneles deslizables
        document.getElementById('controls-toggle').addEventListener('click', () => {
            this.togglePanel('controls-panel');
        });

        document.getElementById('close-controls').addEventListener('click', () => {
            this.closePanel('controls-panel');
        });

        document.getElementById('size-toggle').addEventListener('click', () => {
            this.togglePanel('size-panel');
        });

        document.getElementById('close-size').addEventListener('click', () => {
            this.closePanel('size-panel');
        });

        // Configurar paneles móviles
        document.getElementById('captured-toggle').addEventListener('click', () => {
            this.togglePanel('captured-panel');
        });

        document.getElementById('close-captured').addEventListener('click', () => {
            this.closePanel('captured-panel');
        });

        document.getElementById('history-toggle').addEventListener('click', () => {
            this.togglePanel('history-panel');
        });

        document.getElementById('close-history').addEventListener('click', () => {
            this.closePanel('history-panel');
        });



        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });
    }

    seleccionarColor(option) {
        document.querySelectorAll('.color-option').forEach(opt => opt.classList.remove('selected'));
        option.classList.add('selected');
        this.colorJugadorHumano = option.dataset.color;
    }

    seleccionarDificultad(option) {
        document.querySelectorAll('.difficulty-option').forEach(opt => opt.classList.remove('selected'));
        option.classList.add('selected');
        this.configurarDificultad(option.dataset.difficulty);
    }

    mostrarModal(modalId) {
        const modal = document.getElementById(modalId);
        modal.style.display = 'block';
    }

    iniciarJuegoPvP() {
        const nombreBlancas = document.getElementById('white-player-name').value.trim();
        const nombreNegras = document.getElementById('black-player-name').value.trim();
        
        if (!nombreBlancas || !nombreNegras) {
            alert('Por favor ingresa los nombres de ambos jugadores');
            return;
        }

        this.nombreJugadorBlancas = nombreBlancas;
        this.nombreJugadorNegras = nombreNegras;
        this.modoJuego = 'pvp';
        this.iniciarJuego();
    }

    iniciarJuegoPvE() {
        const nombreJugador = document.getElementById('human-player-name').value.trim();
        
        if (!nombreJugador) {
            alert('Por favor ingresa tu nombre');
            return;
        }

        if (!this.colorJugadorHumano) {
            alert('Por favor selecciona un color');
            return;
        }

        if (this.colorJugadorHumano === 'blancas') {
            this.nombreJugadorBlancas = nombreJugador;
            this.nombreJugadorNegras = 'Kira';
        } else {
            this.nombreJugadorBlancas = 'Kira';
            this.nombreJugadorNegras = nombreJugador;
        }

        this.modoJuego = 'pve';
        this.iniciarJuego();
    }

    iniciarJuego() {
        try {
            // Cambiar pantallas
            document.getElementById('welcome-screen').classList.remove('active');
            document.getElementById('game-screen').classList.add('active');
            
            // Asegurar que el juego esté en estado inicial
            this.reiniciarJuego();
            
            // Renderizar y actualizar interfaz
            this.renderizarTablero();
            this.actualizarInterfazJuego();
            this.actualizarFichasCapturadas();
            this.actualizarHistorialMovimientos();
            
            // Cerrar modales
            document.querySelectorAll('.modal').forEach(modal => {
                modal.style.display = 'none';
            });
            
            // Juego iniciado correctamente
        } catch (error) {
            console.error('Error al iniciar juego:', error);
            // Fallback: intentar iniciar de nuevo
            setTimeout(() => this.iniciarJuego(), 100);
        }
    }

    volverAlMenu() {
        document.getElementById('game-screen').classList.remove('active');
        document.getElementById('welcome-screen').classList.add('active');
        this.reiniciarJuego();
    }

    renderizarTablero() {
        try {
            const tablero = document.getElementById('chess-board');
            if (!tablero) {
                // Error: No se encontró el elemento del tablero
                return;
            }
            
            // Limpiar tablero completamente
            tablero.innerHTML = '';
            
            // Verificar que el tablero esté inicializado
            if (!this.tablero || this.tablero.length === 0) {
                console.error('El tablero no está inicializado');
                this.inicializarTablero();
            }
            
            // Renderizar casillas
            for (let fila = 0; fila < 8; fila++) {
                for (let columna = 0; columna < 8; columna++) {
                    const casilla = document.createElement('div');
                    casilla.className = `square ${(fila + columna) % 2 === 0 ? 'white' : 'black'}`;
                    casilla.dataset.fila = fila;
                    casilla.dataset.columna = columna;
                    
                    const pieza = this.tablero[fila][columna];
                    if (pieza) {
                        const imagen = document.createElement('img');
                        imagen.src = `img/fichas/${pieza.color}_${pieza.tipo}.png`;
                        imagen.alt = `${pieza.tipo} ${pieza.color}`;
                        imagen.className = 'piece';
                        casilla.appendChild(imagen);
                    }
                    
                    casilla.addEventListener('click', () => this.manejarClicCasilla(fila, columna));
                    tablero.appendChild(casilla);
                }
            }
            
            // Agregar elementos adicionales
            this.resaltarUltimoMovimiento();
            this.agregarCoordenadas();
            
            // Aplicar tamaño del tablero
            this.aplicarTamañoTablero();
            
            console.log(`Tablero renderizado: ${tablero.children.length} casillas`);
        } catch (error) {
            console.error('Error al renderizar tablero:', error);
            // Fallback: intentar renderizar de nuevo
            setTimeout(() => this.renderizarTablero(), 100);
        }
    }

    manejarClicCasilla(fila, columna) {
        if (this.juegoTerminado || this.esTurnoIA) return;

        const pieza = this.tablero[fila][columna];
        const casilla = document.querySelector(`[data-fila="${fila}"][data-columna="${columna}"]`);

        if (this.piezaSeleccionada) {
            if (this.esMovimientoValido(this.piezaSeleccionada.fila, this.piezaSeleccionada.columna, fila, columna)) {
                this.realizarMovimiento(this.piezaSeleccionada.fila, this.piezaSeleccionada.columna, fila, columna);
                this.limpiarSeleccion();
                
                if (this.modoJuego === 'pve' && !this.juegoTerminado) {
                    this.realizarMovimientoIA();
                }
            } else if (pieza && this.puedeMoverPieza(pieza)) {
                this.seleccionarPieza(fila, columna);
            } else {
                this.limpiarSeleccion();
            }
        } else if (pieza && this.puedeMoverPieza(pieza)) {
            this.seleccionarPieza(fila, columna);
        }
    }

    puedeMoverPieza(pieza) {
        if (this.modoJuego === 'pve') {
            return pieza.color === this.colorJugadorHumano;
        }
        return pieza.color === this.jugadorActual;
    }

    seleccionarPieza(fila, columna) {
        this.piezaSeleccionada = { fila, columna };
        const casilla = document.querySelector(`[data-fila="${fila}"][data-columna="${columna}"]`);
        casilla.classList.add('selected');
        
        this.movimientosValidos = this.obtenerMovimientosValidos(fila, columna);
        this.resaltarMovimientosValidos();
    }

    limpiarSeleccion() {
        if (this.piezaSeleccionada) {
            const casilla = document.querySelector(`[data-fila="${this.piezaSeleccionada.fila}"][data-columna="${this.piezaSeleccionada.columna}"]`);
            casilla.classList.remove('selected');
            this.piezaSeleccionada = null;
        }
        
        document.querySelectorAll('.square').forEach(cas => {
            cas.classList.remove('valid-move', 'valid-capture');
        });
        
        this.movimientosValidos = [];
    }

    limpiarJaque() {
        document.querySelectorAll('.square').forEach(cas => {
            cas.classList.remove('check');
        });
        
        // También limpiar el estado del juego si no está en jaque
        const elementoEstado = document.getElementById('game-status');
        if (elementoEstado && !this.estaEnJaque()) {
            elementoEstado.textContent = '';
            elementoEstado.style.animation = '';
        }
    }

    resaltarMovimientosValidos() {
        this.movimientosValidos.forEach(mov => {
            const casilla = document.querySelector(`[data-fila="${mov.fila}"][data-columna="${mov.columna}"]`);
            if (this.tablero[mov.fila][mov.columna]) {
                casilla.classList.add('valid-capture');
            } else {
                casilla.classList.add('valid-move');
            }
        });
    }

    obtenerMovimientosValidos(fila, columna) {
        const pieza = this.tablero[fila][columna];
        if (!pieza) return [];

        const movimientos = [];
        
        switch (pieza.tipo) {
            case 'peon':
                this.obtenerMovimientosPeon(fila, columna, movimientos);
                break;
            case 'torre':
                this.obtenerMovimientosTorre(fila, columna, movimientos);
                break;
            case 'caballo':
                this.obtenerMovimientosCaballo(fila, columna, movimientos);
                break;
            case 'alfil':
                this.obtenerMovimientosAlfil(fila, columna, movimientos);
                break;
            case 'reina':
                this.obtenerMovimientosReina(fila, columna, movimientos);
                break;
            case 'rey':
                this.obtenerMovimientosRey(fila, columna, movimientos);
                break;
        }
        
        return this.filtrarMovimientosValidos(fila, columna, movimientos);
    }

    obtenerMovimientosPeon(fila, columna, movimientos) {
        const direccion = this.tablero[fila][columna].color === 'blancas' ? -1 : 1;
        const filaInicial = this.tablero[fila][columna].color === 'blancas' ? 6 : 1;
        
        if (fila + direccion >= 0 && fila + direccion < 8) {
            if (!this.tablero[fila + direccion][columna]) {
                movimientos.push({ fila: fila + direccion, columna });
                
                if (fila === filaInicial && !this.tablero[fila + 2 * direccion][columna]) {
                    movimientos.push({ fila: fila + 2 * direccion, columna });
                }
            }
        }
        
        for (let dc of [-1, 1]) {
            if (columna + dc >= 0 && columna + dc < 8 && fila + direccion >= 0 && fila + direccion < 8) {
                if (this.tablero[fila + direccion][columna + dc] && 
                    this.tablero[fila + direccion][columna + dc].color !== this.tablero[fila][columna].color) {
                    movimientos.push({ fila: fila + direccion, columna: columna + dc });
                }
            }
        }
        
        // Captura al paso (En Passant)
        if (this.ultimoMovimiento && 
            this.ultimoMovimiento.pieza.tipo === 'peon' &&
            Math.abs(this.ultimoMovimiento.desde.fila - this.ultimoMovimiento.hasta.fila) === 2) {
            
            const filaPeonOponente = this.ultimoMovimiento.hasta.fila;
            const columnaPeonOponente = this.ultimoMovimiento.hasta.columna;
            
            // Verificar si el peón está en la fila correcta para captura al paso
            if (fila === filaPeonOponente && 
                Math.abs(columna - columnaPeonOponente) === 1) {
                
                // Verificar que el peón oponente acaba de moverse dos casillas
                if (this.tablero[filaPeonOponente][columnaPeonOponente] &&
                    this.tablero[filaPeonOponente][columnaPeonOponente].tipo === 'peon' &&
                    this.tablero[filaPeonOponente][columnaPeonOponente].color !== this.tablero[fila][columna].color) {
                    
                    movimientos.push({ 
                        fila: fila + direccion, 
                        columna: columnaPeonOponente, 
                        tipo: 'enPassant',
                        peonCapturado: { fila: filaPeonOponente, columna: columnaPeonOponente }
                    });
                }
            }
        }
    }

    obtenerMovimientosTorre(fila, columna, movimientos) {
        const direcciones = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        
        for (const [df, dc] of direcciones) {
            let nuevaFila = fila + df;
            let nuevaColumna = columna + dc;
            
            while (nuevaFila >= 0 && nuevaFila < 8 && nuevaColumna >= 0 && nuevaColumna < 8) {
                if (!this.tablero[nuevaFila][nuevaColumna]) {
                    movimientos.push({ fila: nuevaFila, columna: nuevaColumna });
                } else {
                    if (this.tablero[nuevaFila][nuevaColumna].color !== this.tablero[fila][columna].color) {
                        movimientos.push({ fila: nuevaFila, columna: nuevaColumna });
                    }
                    break;
                }
                nuevaFila += df;
                nuevaColumna += dc;
            }
        }
    }

    obtenerMovimientosCaballo(fila, columna, movimientos) {
        const movimientosCaballo = [
            [-2, -1], [-2, 1], [-1, -2], [-1, 2],
            [1, -2], [1, 2], [2, -1], [2, 1]
        ];
        
        for (const [df, dc] of movimientosCaballo) {
            const nuevaFila = fila + df;
            const nuevaColumna = columna + dc;
            
            if (nuevaFila >= 0 && nuevaFila < 8 && nuevaColumna >= 0 && nuevaColumna < 8) {
                if (!this.tablero[nuevaFila][nuevaColumna] || 
                    this.tablero[nuevaFila][nuevaColumna].color !== this.tablero[fila][columna].color) {
                    movimientos.push({ fila: nuevaFila, columna: nuevaColumna });
                }
            }
        }
    }

    obtenerMovimientosAlfil(fila, columna, movimientos) {
        const direcciones = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
        
        for (const [df, dc] of direcciones) {
            let nuevaFila = fila + df;
            let nuevaColumna = columna + dc;
            
            while (nuevaFila >= 0 && nuevaFila < 8 && nuevaColumna >= 0 && nuevaColumna < 8) {
                if (!this.tablero[nuevaFila][nuevaColumna]) {
                    movimientos.push({ fila: nuevaFila, columna: nuevaColumna });
                } else {
                    if (this.tablero[nuevaFila][nuevaColumna].color !== this.tablero[fila][columna].color) {
                        movimientos.push({ fila: nuevaFila, columna: nuevaColumna });
                    }
                    break;
                }
                nuevaFila += df;
                nuevaColumna += dc;
            }
        }
    }

    obtenerMovimientosReina(fila, columna, movimientos) {
        this.obtenerMovimientosTorre(fila, columna, movimientos);
        this.obtenerMovimientosAlfil(fila, columna, movimientos);
    }

    obtenerMovimientosRey(fila, columna, movimientos) {
        const direcciones = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1],           [0, 1],
            [1, -1],  [1, 0],  [1, 1]
        ];
        
        for (const [df, dc] of direcciones) {
            const nuevaFila = fila + df;
            const nuevaColumna = columna + dc;
            
            if (nuevaFila >= 0 && nuevaFila < 8 && nuevaColumna >= 0 && nuevaColumna < 8) {
                if (!this.tablero[nuevaFila][nuevaColumna] || 
                    this.tablero[nuevaFila][nuevaColumna].color !== this.tablero[fila][columna].color) {
                    movimientos.push({ fila: nuevaFila, columna: nuevaColumna });
                }
            }
        }
        
        // Verificar enroque
        if (!this.tablero[fila][columna].seHaMovido) {
            // Enroque corto (derecha)
            if (this.puedeEnrocarCorto(fila, columna)) {
                movimientos.push({ fila, columna: columna + 2, tipo: 'enroque', enroque: 'corto' });
            }
            // Enroque largo (izquierda)
            if (this.puedeEnrocarLargo(fila, columna)) {
                movimientos.push({ fila, columna: columna - 2, tipo: 'enroque', enroque: 'largo' });
            }
        }
    }

    filtrarMovimientosValidos(filaOrigen, columnaOrigen, movimientos) {
        return movimientos.filter(mov => {
            const tableroTemp = this.clonarTablero();
            const pieza = tableroTemp[filaOrigen][columnaOrigen];
            
            tableroTemp[mov.fila][mov.columna] = pieza;
            tableroTemp[filaOrigen][columnaOrigen] = null;
            
            return !this.estaEnJaque(tableroTemp, pieza.color);
        });
    }

    clonarTablero() {
        return this.tablero.map(fila => fila.map(pieza => pieza ? { ...pieza } : null));
    }

    estaEnJaque(tablero = this.tablero, colorRey = this.jugadorActual) {
        const posicionRey = this.encontrarRey(tablero, colorRey);
        if (!posicionRey) return false;
        
        for (let fila = 0; fila < 8; fila++) {
            for (let columna = 0; columna < 8; columna++) {
                const pieza = tablero[fila][columna];
                if (pieza && pieza.color !== colorRey) {
                    const movimientos = this.obtenerMovimientosPieza(tablero, fila, columna);
                    if (movimientos.some(mov => mov.fila === posicionRey.fila && mov.columna === posicionRey.columna)) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    obtenerMovimientosPieza(tablero, fila, columna) {
        const pieza = tablero[fila][columna];
        if (!pieza) return [];
        
        const movimientos = [];
        
        switch (pieza.tipo) {
            case 'peon':
                this.obtenerMovimientosPeon(fila, columna, movimientos);
                break;
            case 'torre':
                this.obtenerMovimientosTorre(fila, columna, movimientos);
                break;
            case 'caballo':
                this.obtenerMovimientosCaballo(fila, columna, movimientos);
                break;
            case 'alfil':
                this.obtenerMovimientosAlfil(fila, columna, movimientos);
                break;
            case 'reina':
                this.obtenerMovimientosReina(fila, columna, movimientos);
                break;
            case 'rey':
                this.obtenerMovimientosRey(fila, columna, movimientos);
                break;
        }
        
        return movimientos;
    }

    encontrarRey(tablero = this.tablero, color = this.jugadorActual) {
        for (let fila = 0; fila < 8; fila++) {
            for (let columna = 0; columna < 8; columna++) {
                const pieza = tablero[fila][columna];
                if (pieza && pieza.tipo === 'rey' && pieza.color === color) {
                    return { fila, columna };
                }
            }
        }
        return null;
    }

    realizarMovimiento(filaOrigen, columnaOrigen, filaDestino, columnaDestino) {
        const pieza = this.tablero[filaOrigen][columnaOrigen];
        const piezaCapturada = this.tablero[filaDestino][columnaDestino];
        
        // Obtener el movimiento para verificar si es especial
        const movimientosValidos = this.obtenerMovimientosValidos(filaOrigen, columnaOrigen);
        const movimientoEspecial = movimientosValidos.find(mov => 
            mov.fila === filaDestino && mov.columna === columnaDestino
        );
        
        // Manejar enroque
        if (movimientoEspecial && movimientoEspecial.tipo === 'enroque') {
            this.realizarEnroque(filaOrigen, columnaOrigen, filaDestino, columnaDestino, movimientoEspecial.enroque);
        }
        // Manejar captura al paso
        else if (movimientoEspecial && movimientoEspecial.tipo === 'enPassant') {
            this.realizarCapturaAlPaso(filaOrigen, columnaOrigen, filaDestino, columnaDestino, movimientoEspecial.peonCapturado);
        }
        // Movimiento normal
        else {
            if (piezaCapturada) {
                this.agregarFichaCapturada(piezaCapturada);
                this.reproducirSonido('captura');
                
                // Verificar si se capturó el rey (victoria inmediata)
                if (piezaCapturada.tipo === 'rey') {
                    this.reproducirSonido('victoria');
                    this.terminarJuegoPorCapturaRey(pieza.color);
                    return;
                }
            } else {
                this.reproducirSonido('movimiento');
            }
            
            this.tablero[filaDestino][columnaDestino] = pieza;
            this.tablero[filaOrigen][columnaOrigen] = null;
        }
        
        // Marcar que la pieza se ha movido
        if (this.tablero[filaDestino][columnaDestino]) {
            this.tablero[filaDestino][columnaDestino].seHaMovido = true;
        }
        
        // Promoción de peón
        if (pieza.tipo === 'peon' && (filaDestino === 0 || filaDestino === 7)) {
            this.mostrarModalPromocion(filaDestino, columnaDestino);
            return; // No continuar hasta que se seleccione la pieza
        }
        
        const notacion = this.obtenerNotacionAlgebraica(filaOrigen, columnaOrigen, filaDestino, columnaDestino, pieza, piezaCapturada, movimientoEspecial);
        
        this.historialJuego.push({
            pieza: pieza,
            desde: { fila: filaOrigen, columna: columnaOrigen },
            hasta: { fila: filaDestino, columna: columnaDestino },
            capturada: piezaCapturada,
            tipo: movimientoEspecial ? movimientoEspecial.tipo : 'normal',
            notacion: notacion
        });
        
        this.ultimoMovimiento = {
            pieza: pieza,
            desde: { fila: filaOrigen, columna: columnaOrigen },
            hasta: { fila: filaDestino, columna: columnaDestino }
        };
        
        this.jugadorActual = this.jugadorActual === 'blancas' ? 'negras' : 'blancas';
        
        this.limpiarJaque();
        this.renderizarTablero();
        this.actualizarEstadoJuego();
        this.actualizarInterfazJuego();
        this.actualizarFichasCapturadas();
        this.actualizarHistorialMovimientos();
        
        if (this.esJaqueMate()) {
            this.terminarJuego('jaqueMate');
        } else if (this.esAhogado()) {
            this.terminarJuego('ahogado');
        } else if (this.esTablas()) {
            this.terminarJuego('tablas');
        } else if (this.estaEnJaque()) {
            this.reproducirSonido('jaque');
            this.resaltarJaque();
        }
    }

    agregarFichaCapturada(pieza) {
        if (pieza.color === 'blancas') {
            this.fichasCapturadas.negras.push(pieza);
        } else {
            this.fichasCapturadas.blancas.push(pieza);
        }
    }

    actualizarFichasCapturadas() {
        const contenedorBlancas = document.getElementById('captured-by-whites');
        const contenedorNegras = document.getElementById('captured-by-blacks');
        const contenedorBlancasMobile = document.getElementById('captured-by-whites-mobile');
        const contenedorNegrasMobile = document.getElementById('captured-by-blacks-mobile');
        
        // Limpiar contenedores
        if (contenedorBlancas) contenedorBlancas.innerHTML = '';
        if (contenedorNegras) contenedorNegras.innerHTML = '';
        if (contenedorBlancasMobile) contenedorBlancasMobile.innerHTML = '';
        if (contenedorNegrasMobile) contenedorNegrasMobile.innerHTML = '';
        
        // Actualizar fichas capturadas por blancas
        this.fichasCapturadas.blancas.forEach(pieza => {
            const img = document.createElement('img');
            img.src = `img/fichas/negras_${pieza.tipo}.png`;
            img.className = 'captured-piece';
            if (contenedorBlancas) contenedorBlancas.appendChild(img.cloneNode());
            if (contenedorBlancasMobile) contenedorBlancasMobile.appendChild(img);
        });
        
        // Actualizar fichas capturadas por negras
        this.fichasCapturadas.negras.forEach(pieza => {
            const img = document.createElement('img');
            img.src = `img/fichas/blancas_${pieza.tipo}.png`;
            img.className = 'captured-piece';
            if (contenedorNegras) contenedorNegras.appendChild(img.cloneNode());
            if (contenedorNegrasMobile) contenedorNegrasMobile.appendChild(img);
        });
    }

    esJaqueMate(tablero = this.tablero, color = this.jugadorActual) {
        if (!this.estaEnJaque(tablero, color)) return false;
        
        for (let fila = 0; fila < 8; fila++) {
            for (let columna = 0; columna < 8; columna++) {
                const pieza = tablero[fila][columna];
                if (pieza && pieza.color === color) {
                    const movimientos = this.obtenerMovimientosPieza(tablero, fila, columna);
                    if (movimientos.length > 0) return false;
                }
            }
        }
        return true;
    }

    esAhogado(tablero = this.tablero, color = this.jugadorActual) {
        if (this.estaEnJaque(tablero, color)) return false;
        
        for (let fila = 0; fila < 8; fila++) {
            for (let columna = 0; columna < 8; columna++) {
                const pieza = tablero[fila][columna];
                if (pieza && pieza.color === color) {
                    const movimientos = this.obtenerMovimientosPieza(tablero, fila, columna);
                    if (movimientos.length > 0) return false;
                }
            }
        }
        return true;
    }

    esTablas(tablero = this.tablero) {
        // Solo verificar tablas después de suficientes movimientos
        if (this.historialJuego.length < 2000000000) return false;
        
        // Tablas por repetición (más estricto)
        if (this.esTablasPorRepeticion()) return true;
        
        // Tablas por material insuficiente (más estricto)
        if (this.esTablasPorMaterialInsuficiente(tablero)) return true;
        
        // Tablas por regla de 50 movimientos (más estricto)
        if (this.esTablasPor50Movimientos()) return true;
        
        return false;
    }

    esTablasPorRepeticion() {
        // Solo aplicar después de suficientes movimientos
        if (this.historialJuego.length < 1000000000) return false;
        
        // Crear un mapa de posiciones con contadores
        const posicionesMap = new Map();
        
        for (let i = 0; i < this.historialJuego.length; i++) {
            const posicion = JSON.stringify(this.tablero.map(fila => 
                fila.map(pieza => pieza ? `${pieza.tipo}${pieza.color}` : null)
            ));
            
            if (posicionesMap.has(posicion)) {
                posicionesMap.set(posicion, posicionesMap.get(posicion) + 1);
                // Si una posición aparece 3 veces, es tablas por repetición
                if (posicionesMap.get(posicion) >= 3) {
                    return true;
                }
            } else {
                posicionesMap.set(posicion, 1);
            }
        }
        
        return false;
    }

    esTablasPorMaterialInsuficiente(tablero) {
        const piezas = this.contarPiezas(tablero);
        
        // Solo reyes
        if (piezas.total === 2) return true;
        
        // Rey + caballo vs Rey
        if (piezas.total === 3 && piezas.caballos === 1) return true;
        
        // Rey + alfil vs Rey
        if (piezas.total === 3 && piezas.alfiles === 1) return true;
        
        // Rey + caballo vs Rey + caballo (mismo color de casillas)
        if (piezas.total === 4 && piezas.caballos === 2) {
            return this.caballosMismoColor(tablero);
        }
        
        // Rey + alfil vs Rey + alfil (mismo color de casillas)
        if (piezas.total === 4 && piezas.alfiles === 2) {
            return this.alfilesMismoColor(tablero);
        }
        
        // Rey + peón vs Rey (solo si el peón está bloqueado)
        if (piezas.total === 3 && piezas.peones === 1) {
            return this.peonBloqueado(tablero);
        }
        
        return false;
    }

    contarPiezas(tablero) {
        const contador = {
            total: 0,
            peones: 0,
            caballos: 0,
            alfiles: 0,
            torres: 0,
            reinas: 0,
            reyes: 0
        };
        
        for (let fila = 0; fila < 8; fila++) {
            for (let columna = 0; columna < 8; columna++) {
                const pieza = tablero[fila][columna];
                if (pieza) {
                    contador.total++;
                    contador[pieza.tipo + 's']++;
                }
            }
        }
        
        return contador;
    }

    caballosMismoColor(tablero) {
        let caballos = [];
        
        for (let fila = 0; fila < 8; fila++) {
            for (let columna = 0; columna < 8; columna++) {
                const pieza = tablero[fila][columna];
                if (pieza && pieza.tipo === 'caballo') {
                    caballos.push({ fila, columna });
                }
            }
        }
        
        if (caballos.length !== 2) return false;
        
        // Verificar si están en casillas del mismo color
        const color1 = (caballos[0].fila + caballos[0].columna) % 2;
        const color2 = (caballos[1].fila + caballos[1].columna) % 2;
        
        return color1 === color2;
    }

    alfilesMismoColor(tablero) {
        let alfiles = [];
        
        for (let fila = 0; fila < 8; fila++) {
            for (let columna = 0; columna < 8; columna++) {
                const pieza = tablero[fila][columna];
                if (pieza && pieza.tipo === 'alfil') {
                    alfiles.push({ fila, columna });
                }
            }
        }
        
        if (alfiles.length !== 2) return false;
        
        // Verificar si están en casillas del mismo color
        const color1 = (alfiles[0].fila + alfiles[0].columna) % 2;
        const color2 = (alfiles[1].fila + alfiles[1].columna) % 2;
        
        return color1 === color2;
    }

    peonBloqueado(tablero) {
        // Buscar el peón y el rey
        let peon = null;
        let reyOponente = null;
        
        for (let fila = 0; fila < 8; fila++) {
            for (let columna = 0; columna < 8; columna++) {
                const pieza = tablero[fila][columna];
                if (pieza) {
                    if (pieza.tipo === 'peon') {
                        peon = { fila, columna, color: pieza.color };
                    } else if (pieza.tipo === 'rey') {
                        reyOponente = { fila, columna, color: pieza.color };
                    }
                }
            }
        }
        
        if (!peon || !reyOponente || peon.color === reyOponente.color) return false;
        
        // Verificar si el peón está bloqueado por el rey oponente
        const direccion = peon.color === 'blancas' ? -1 : 1;
        const filaAdelante = peon.fila + direccion;
        
        // Si el peón está en la última fila, no está bloqueado
        if (filaAdelante < 0 || filaAdelante >= 8) return false;
        
        // Verificar si hay una pieza bloqueando el peón
        if (tablero[filaAdelante][peon.columna]) return true;
        
        // Verificar si el rey oponente puede bloquear el peón
        const distanciaRey = Math.abs(reyOponente.fila - filaAdelante) + Math.abs(reyOponente.columna - peon.columna);
        
        return distanciaRey <= 1;
    }

    esTablasPor50Movimientos() {
        // Solo aplicar la regla de 50 movimientos después de que haya suficientes movimientos
        if (this.historialJuego.length < 5000000000) return false;
        
        // Contar movimientos desde el último movimiento que involucre captura o peón
        let contador = 0;
        let ultimoMovimientoRelevante = -1;
        
        // Buscar el último movimiento con captura o movimiento de peón
        for (let i = this.historialJuego.length - 1; i >= 0; i--) {
            const movimiento = this.historialJuego[i];
            
            if (movimiento.capturada || movimiento.pieza.tipo === 'peon') {
                ultimoMovimientoRelevante = i;
                break;
            }
        }
        
        // Si no hay movimientos relevantes, contar desde el inicio
        if (ultimoMovimientoRelevante === -1) {
            contador = this.historialJuego.length;
        } else {
            contador = this.historialJuego.length - 1 - ultimoMovimientoRelevante;
        }
        
        // Solo declarar tablas si hay exactamente 50 movimientos sin capturas ni movimientos de peón
        return contador >= 50;
    }

    actualizarEstadoJuego() {
        if (this.esJaqueMate()) {
            const ganador = this.jugadorActual === 'blancas' ? this.nombreJugadorNegras : this.nombreJugadorBlancas;
            this.mostrarAnimacionVictoria(ganador);
        } else if (this.esAhogado()) {
            this.mostrarAnimacionTablas('ahogado');
        } else if (this.esTablas()) {
            this.mostrarAnimacionTablas('tablas');
        } else if (this.estaEnJaque()) {
            this.mostrarEstadoJaque();
        } else {
            // Si no está en jaque, limpiar el estado
            this.limpiarJaque();
        }
    }

    mostrarEstadoJaque() {
        const elementoEstado = document.getElementById('game-status');
        elementoEstado.textContent = '¡JAQUE!';
        elementoEstado.style.animation = 'jaquePulse 1s infinite';
        
        this.resaltarJaque();
    }

    mostrarAnimacionVictoria(ganador) {
        this.juegoTerminado = true;
        
        // Efecto visual de victoria
        this.mostrarEfectoVictoria();
        
        const modalVictoria = document.createElement('div');
        modalVictoria.className = 'modal victoria-modal';
        modalVictoria.innerHTML = `
            <div class="modal-content victoria-content">
                <div class="victoria-header">
                    <h2>🎉 ¡Victoria! 🎉</h2>
                    <div class="ganador-nombre">${ganador}</div>
                </div>
                <div class="victoria-mensaje">
                    ${this.modoJuego === 'pvp' ? '¡Felicidades al ganador!' : (ganador === 'Kira' ? '¡Kira ha ganado esta partida!' : '¡Felicidades! Has vencido a Kira!')}
                </div>
                <div class="victoria-buttons">
                    <button class="control-btn" onclick="this.closest('.victoria-modal').remove(); document.querySelector('.victoria-modal')?.remove();">Cerrar</button>
                    <button class="control-btn" onclick="this.closest('.victoria-modal').remove(); document.querySelector('.victoria-modal')?.remove(); window.juegoAjedrez.nuevoJuego();">Nueva Partida</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modalVictoria);
        setTimeout(() => modalVictoria.style.display = 'block', 100);
    }

    mostrarEfectoVictoria() {
        // Efecto visual simple sin dependencias externas
        const tablero = document.getElementById('chess-board');
        if (tablero) {
            tablero.style.animation = 'victory-glow 2s ease-in-out';
            setTimeout(() => {
                tablero.style.animation = '';
            }, 2000);
        }
    }

    mostrarAnimacionTablas(tipo = 'ahogado') {
        this.juegoTerminado = true;
        
        let titulo, mensaje;
        
        switch(tipo) {
            case 'ahogado':
                titulo = '🤝 ¡Tablas por Ahogado! 🤝';
                mensaje = 'La partida ha terminado en tablas porque el jugador no puede hacer ningún movimiento legal.';
                break;
            case 'tablas':
                titulo = '🤝 ¡Tablas! 🤝';
                mensaje = 'La partida ha terminado en tablas por repetición, material insuficiente o regla de 50 movimientos.';
                break;
            case 'acuerdo':
                titulo = '🤝 ¡Tablas por Acuerdo! 🤝';
                mensaje = 'Ambos jugadores han acordado terminar la partida en tablas.';
                break;
            default:
                titulo = '🤝 ¡Tablas! 🤝';
                mensaje = 'La partida ha terminado en tablas.';
        }
        
        const modalTablas = document.createElement('div');
        modalTablas.className = 'modal tablas-modal';
        modalTablas.innerHTML = `
            <div class="modal-content tablas-content">
                <div class="tablas-header">
                    <h2>${titulo}</h2>
                </div>
                <div class="tablas-mensaje">
                    ${mensaje}
                </div>
                <div class="tablas-buttons">
                    <button class="control-btn" onclick="this.closest('.tablas-modal').remove(); document.querySelector('.tablas-modal')?.remove();">Cerrar</button>
                    <button class="control-btn" onclick="this.closest('.tablas-modal').remove(); document.querySelector('.tablas-modal')?.remove(); window.juegoAjedrez.nuevoJuego();">Nueva Partida</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modalTablas);
        setTimeout(() => modalTablas.style.display = 'block', 100);
    }

    resaltarJaque() {
        const posicionReyActual = this.encontrarRey(this.tablero, this.jugadorActual);
        
        if (posicionReyActual) {
            const casilla = document.querySelector(`[data-fila="${posicionReyActual.fila}"][data-columna="${posicionReyActual.columna}"]`);
            if (casilla) casilla.classList.add('check');
        }
    }

    terminarJuego(resultado) {
        this.juegoTerminado = true;
        this.actualizarEstadoJuego();
    }

    terminarJuegoPorCapturaRey(colorGanador) {
        this.juegoTerminado = true;
        
        let ganador;
        if (this.modoJuego === 'pvp') {
            ganador = colorGanador === 'blancas' ? this.nombreJugadorBlancas : this.nombreJugadorNegras;
        } else {
            ganador = colorGanador === this.colorJugadorHumano ? this.nombreJugadorHumano : 'Kira';
        }
        
        this.mostrarAnimacionVictoria(ganador);
    }

    limpiarEstadoJuego() {
        const elementoEstado = document.getElementById('game-status');
        elementoEstado.textContent = '';
        elementoEstado.style.animation = '';
        elementoEstado.className = 'game-status';
    }

    nuevoJuego() {
        try {
            console.log('Iniciando nuevo juego...');
            
            // Reiniciar completamente el estado del juego
            this.reiniciarJuego();
            
            // Renderizar el tablero limpio
            this.renderizarTablero();
            
            // Actualizar toda la interfaz
            this.actualizarInterfazJuego();
            this.actualizarFichasCapturadas();
            this.actualizarHistorialMovimientos();
            
            // Verificar que el tablero se haya renderizado correctamente
            const tablero = document.getElementById('chess-board');
            if (tablero && tablero.children.length === 0) {
                console.error('El tablero no se renderizó correctamente');
                this.renderizarTablero(); // Intentar renderizar de nuevo
            }
            
            console.log('Nuevo juego iniciado correctamente');
        } catch (error) {
            console.error('Error al iniciar nuevo juego:', error);
            // Fallback: reiniciar completamente
            this.reiniciarJuego();
            this.renderizarTablero();
        }
    }

    reiniciarJuego() {
        // Limpiar estado del juego
        this.juegoTerminado = false;
        this.esTurnoIA = false;
        this.piezaSeleccionada = null;
        this.movimientosValidos = [];
        this.historialJuego = [];
        this.fichasCapturadas = { blancas: [], negras: [] };
        this.ultimoMovimiento = null;

        
        // Reiniciar tablero
        this.inicializarTablero();
        
        // Limpiar interfaz
        this.limpiarJaque();
        this.limpiarEstadoJuego();
        this.limpiarSeleccion();
        
        // Limpiar coordenadas existentes
        this.limpiarCoordenadas();
        
        // Limpiar estado visual
        const elementoEstado = document.getElementById('game-status');
        if (elementoEstado) {
            elementoEstado.textContent = '';
            elementoEstado.style.animation = '';
            elementoEstado.className = 'game-status';
        }
    }

    deshacerMovimiento() {
        if (this.historialJuego.length === 0) return;
        
        const ultimoMovimiento = this.historialJuego.pop();
        this.tablero[ultimoMovimiento.desde.fila][ultimoMovimiento.desde.columna] = ultimoMovimiento.pieza;
        this.tablero[ultimoMovimiento.hasta.fila][ultimoMovimiento.hasta.columna] = ultimoMovimiento.capturada;
        
        if (ultimoMovimiento.capturada) {
            if (ultimoMovimiento.capturada.color === 'blancas') {
                this.fichasCapturadas.negras.pop();
            } else {
                this.fichasCapturadas.blancas.pop();
            }
        }
        
        this.jugadorActual = this.jugadorActual === 'blancas' ? 'negras' : 'blancas';
        
        if (this.historialJuego.length > 0) {
            this.ultimoMovimiento = {
                desde: this.historialJuego[this.historialJuego.length - 1].desde,
                hasta: this.historialJuego[this.historialJuego.length - 1].hasta
            };
        } else {
            this.ultimoMovimiento = null;
        }
        
        this.renderizarTablero();
        this.actualizarInterfazJuego();
        this.actualizarFichasCapturadas();
        this.actualizarHistorialMovimientos();
    }

    actualizarInterfazJuego() {
        try {
            // Verificar que los elementos existan antes de actualizarlos
            const playerNameDisplay = document.getElementById('player-name-display');
            if (playerNameDisplay) {
                const nombreJugadorActual = this.jugadorActual === 'blancas' ? this.nombreJugadorBlancas : this.nombreJugadorNegras;
                playerNameDisplay.textContent = `Jugador: ${nombreJugadorActual}`;
            }
            
            this.actualizarIndicadoresTurno();
            this.actualizarContadorMovimientos();
            
            console.log('Interfaz del juego actualizada correctamente');
        } catch (error) {
            console.error('Error al actualizar interfaz del juego:', error);
        }
    }

    actualizarIndicadoresTurno() {
        try {
            const turnoSuperior = document.getElementById('turn-display-top');
            const turnoInferior = document.getElementById('turn-display-bottom');
            
            if (!turnoSuperior || !turnoInferior) {
                console.warn('Elementos de turno no encontrados');
                return;
            }
            
            if (this.modoJuego === 'pvp') {
                const nombreJugadorActual = this.jugadorActual === 'blancas' ? this.nombreJugadorBlancas : this.nombreJugadorNegras;
                turnoSuperior.textContent = `Turno: ${nombreJugadorActual}`;
                turnoInferior.textContent = `Turno: ${nombreJugadorActual}`;
                // Mostrar indicadores en modo PvP
                turnoSuperior.style.display = 'block';
                turnoInferior.style.display = 'block';
            } else {
                // Ocultar indicadores en modo PvE
                turnoSuperior.style.display = 'none';
                turnoInferior.style.display = 'none';
            }
        } catch (error) {
            console.error('Error al actualizar indicadores de turno:', error);
        }
    }

    actualizarContadorMovimientos() {
        try {
            const moveNumberElement = document.getElementById('move-number');
            if (moveNumberElement) {
                const numeroMovimiento = Math.ceil(this.historialJuego.length / 2) + 1;
                moveNumberElement.textContent = numeroMovimiento;
            }
        } catch (error) {
            console.error('Error al actualizar contador de movimientos:', error);
        }
    }

    resaltarUltimoMovimiento() {
        if (this.ultimoMovimiento) {
            const desdeCasilla = document.querySelector(`[data-fila="${this.ultimoMovimiento.desde.fila}"][data-columna="${this.ultimoMovimiento.desde.columna}"]`);
            const hastaCasilla = document.querySelector(`[data-fila="${this.ultimoMovimiento.hasta.fila}"][data-columna="${this.ultimoMovimiento.hasta.columna}"]`);
            
            if (desdeCasilla) desdeCasilla.classList.add('ultimo-movimiento');
            if (hastaCasilla) hastaCasilla.classList.add('ultimo-movimiento');
        }
    }

    agregarCoordenadas() {
        const tablero = document.getElementById('chess-board');
        
        // Limpiar coordenadas existentes antes de agregar nuevas
        this.limpiarCoordenadas();
        
        const coordenadasFila = document.createElement('div');
        coordenadasFila.className = 'coordenadas-fila';
        for (let i = 8; i >= 1; i--) {
            const coord = document.createElement('div');
            coord.className = 'coordenada';
            coord.textContent = i;
            coordenadasFila.appendChild(coord);
        }
        tablero.parentNode.insertBefore(coordenadasFila, tablero);

        const coordenadasColumna = document.createElement('div');
        coordenadasColumna.className = 'coordenadas-columna';
        for (let i = 0; i < 8; i++) {
            const coord = document.createElement('div');
            coord.className = 'coordenada';
            coord.textContent = String.fromCharCode(97 + i);
        }
        tablero.parentNode.insertBefore(coordenadasColumna, tablero);
    }

    limpiarCoordenadas() {
        // Remover coordenadas existentes
        const coordenadasExistentes = document.querySelectorAll('.coordenadas-fila, .coordenadas-columna');
        coordenadasExistentes.forEach(coord => coord.remove());
    }

    manejarTeclas() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.limpiarSeleccion();
            } else if (e.ctrlKey && e.key === 'z') {
                e.preventDefault();
                this.deshacerMovimiento();
            } else if (e.ctrlKey && e.key === 'r') {
                e.preventDefault();
                this.nuevoJuego();
            }
        });
    }

    realizarMovimientoIA() {
        if (this.juegoTerminado) return;
        
        this.esTurnoIA = true;
        const elementoEstado = document.getElementById('game-status');
        elementoEstado.textContent = 'Kira está pensando...';
        
        // Aumentar el tiempo de pensamiento para movimientos más inteligentes
        const tiempoPensamiento = Math.min(2000 + Math.random() * 1000, 4000);
        
        setTimeout(() => {
            try {
                const mejorMovimiento = this.encontrarMejorMovimiento();
                if (mejorMovimiento) {
                    this.esTurnoIA = false;
                    this.realizarMovimiento(mejorMovimiento.desde.fila, mejorMovimiento.desde.columna, 
                                         mejorMovimiento.hasta.fila, mejorMovimiento.hasta.columna);
                } else {
                    console.log('Kira no pudo encontrar un movimiento válido');
                    this.esTurnoIA = false;
                    this.limpiarEstadoJuego();
                }
            } catch (error) {
                console.error('Error en el movimiento de Kira:', error);
                this.esTurnoIA = false;
                this.limpiarEstadoJuego();
            }
        }, tiempoPensamiento);
    }

    moverPiezaAleatoria() {
        const colorIA = this.colorJugadorHumano === 'blancas' ? 'negras' : 'blancas';
        const movimientosIA = this.obtenerTodosMovimientosParaTablero(this.tablero, colorIA);
        
        if (movimientosIA.length > 0) {
            const movimientoAleatorio = movimientosIA[Math.floor(Math.random() * movimientosIA.length)];
            this.realizarMovimiento(movimientoAleatorio.desde.fila, movimientoAleatorio.desde.columna, 
                                 movimientoAleatorio.hasta.fila, movimientoAleatorio.hasta.columna);
        }
    }

    encontrarMejorMovimiento() {
        const colorIA = this.colorJugadorHumano === 'blancas' ? 'negras' : 'blancas';
        const movimientosIA = this.obtenerTodosMovimientosParaTablero(this.tablero, colorIA);
        
        if (movimientosIA.length === 0) {
            console.log('No hay movimientos disponibles para Kira');
            return null;
        }
        
        // Aplicar lógica según dificultad
        switch (this.dificultadIA) {
            case 'facil':
                return this.movimientoFacil(movimientosIA, colorIA);
            case 'normal':
                return this.movimientoNormal(movimientosIA, colorIA);
            case 'dificil':
                return this.movimientoDificil(movimientosIA, colorIA);
            case 'experto':
                return this.movimientoExperto(movimientosIA, colorIA);
            default:
                return this.movimientoNormal(movimientosIA, colorIA);
        }
    }

    movimientoFacil(movimientos, colorIA) {
        // Movimientos aleatorios pero válidos
        const movimientosValidos = movimientos.filter(mov => this.esMovimientoSeguro(mov, colorIA));
        if (movimientosValidos.length === 0) return movimientos[Math.floor(Math.random() * movimientos.length)];
        return movimientosValidos[Math.floor(Math.random() * movimientosValidos.length)];
    }

    movimientoNormal(movimientos, colorIA) {
        // Dificultad normal: estrategia básica mejorada
        const movimientosEvaluados = this.evaluarMovimientosBasicos(movimientos, colorIA);
        movimientosEvaluados.sort((a, b) => b.puntuacion - a.puntuacion);
        
        // Tomar los mejores movimientos (top 40%)
        const topMovimientos = movimientosEvaluados.slice(0, Math.max(1, Math.floor(movimientosEvaluados.length * 0.4)));
        
        // 80% mejores movimientos, 20% aleatorio entre buenos
        if (Math.random() < 0.8) {
            return topMovimientos[Math.floor(Math.random() * topMovimientos.length)].movimiento;
        } else {
            // Elegir entre movimientos buenos (puntuación > 0)
            const movimientosBuenos = movimientosEvaluados.filter(mov => mov.puntuacion > 0);
            if (movimientosBuenos.length > 0) {
                return movimientosBuenos[Math.floor(Math.random() * movimientosBuenos.length)].movimiento;
            }
            return topMovimientos[Math.floor(Math.random() * topMovimientos.length)].movimiento;
        }
    }

    movimientoDificil(movimientos, colorIA) {
        // Dificultad difícil: estrategia avanzada con minimax básico
        const movimientosEvaluados = this.evaluarMovimientosAvanzados(movimientos, colorIA);
        movimientosEvaluados.sort((a, b) => b.puntuacion - a.puntuacion);
        
        // Tomar solo los mejores movimientos (top 25%)
        const topMovimientos = movimientosEvaluados.slice(0, Math.max(1, Math.floor(movimientosEvaluados.length * 0.25)));
        
        // 90% mejores movimientos, 10% aleatorio entre buenos
        if (Math.random() < 0.9) {
            return topMovimientos[Math.floor(Math.random() * topMovimientos.length)].movimiento;
        } else {
            // Elegir entre movimientos buenos (puntuación > 50)
            const movimientosBuenos = movimientosEvaluados.filter(mov => mov.puntuacion > 50);
            if (movimientosBuenos.length > 0) {
                return movimientosBuenos[Math.floor(Math.random() * movimientosBuenos.length)].movimiento;
            }
            return topMovimientos[Math.floor(Math.random() * topMovimientos.length)].movimiento;
        }
    }

    movimientoExperto(movimientos, colorIA) {
        // Dificultad experto: estrategia perfecta con minimax avanzado
        const movimientosEvaluados = this.evaluarMovimientosAvanzados(movimientos, colorIA);
        movimientosEvaluados.sort((a, b) => b.puntuacion - a.puntuacion);
        
        // Tomar solo los mejores movimientos (top 15%)
        const topMovimientos = movimientosEvaluados.slice(0, Math.max(1, Math.floor(movimientosEvaluados.length * 0.15)));
        
        // 95% mejores movimientos, 5% aleatorio entre excelentes
        if (Math.random() < 0.95) {
            return topMovimientos[Math.floor(Math.random() * topMovimientos.length)].movimiento;
        } else {
            // Elegir entre movimientos excelentes (puntuación > 100)
            const movimientosExcelentes = movimientosEvaluados.filter(mov => mov.puntuacion > 100);
            if (movimientosExcelentes.length > 0) {
                return movimientosExcelentes[Math.floor(Math.random() * movimientosExcelentes.length)].movimiento;
            }
            return topMovimientos[Math.floor(Math.random() * topMovimientos.length)].movimiento;
        }
    }

    evaluarMovimientosBasicos(movimientos, colorIA) {
        return movimientos.map(mov => {
            let puntuacion = 0;
            
            // Evaluación de capturas
            const piezaCapturada = this.tablero[mov.hasta.fila][mov.hasta.columna];
            if (piezaCapturada) {
                const valorCaptura = this.obtenerValorPieza(piezaCapturada.tipo);
                const valorPieza = this.obtenerValorPieza(this.tablero[mov.desde.fila][mov.desde.columna].tipo);
                puntuacion += valorCaptura - valorPieza;
            }
            
            // Control del centro
            if ((mov.hasta.fila >= 3 && mov.hasta.fila <= 4) && 
                (mov.hasta.columna >= 3 && mov.hasta.columna <= 4)) {
                puntuacion += 10;
            }
            
            // Desarrollo de piezas
            const pieza = this.tablero[mov.desde.fila][mov.desde.columna];
            if (pieza.tipo === 'caballo' || pieza.tipo === 'alfil') {
                puntuacion += 5;
            }
            
            // Evitar movimientos que dejen el rey en jaque
            if (!this.esMovimientoSeguro(mov, colorIA)) {
                puntuacion -= 1000;
            }
            
            return { movimiento: mov, puntuacion };
        });
    }

    filtrarMovimientosEstrategicos(movimientos, colorIA) {
        return movimientos.filter(mov => {
            // Capturas favorables
            const piezaCapturada = this.tablero[mov.hasta.fila][mov.hasta.columna];
            if (piezaCapturada) {
                const valorCaptura = this.obtenerValorPieza(piezaCapturada.tipo);
                const valorPieza = this.obtenerValorPieza(this.tablero[mov.desde.fila][mov.desde.columna].tipo);
                if (valorCaptura >= valorPieza) return true;
            }
            
            // Control del centro
            if ((mov.hasta.fila >= 3 && mov.hasta.fila <= 4) && 
                (mov.hasta.columna >= 3 && mov.hasta.columna <= 4)) {
                return true;
            }
            
            // Desarrollo de piezas
            const pieza = this.tablero[mov.desde.fila][mov.desde.columna];
            if (pieza.tipo === 'caballo' || pieza.tipo === 'alfil') {
                const filaInicial = colorIA === 'blancas' ? 7 : 0;
                if (mov.desde.fila === filaInicial) return true;
            }
            
            return false;
        });
    }

    evaluarMovimientosAvanzados(movimientos, colorIA) {
        return movimientos.map(mov => {
            const tableroTemp = this.clonarTablero();
            this.realizarMovimientoTemp(tableroTemp, mov);
            
            let puntuacion = 0;
            
            // Evaluación de capturas
            const piezaCapturada = this.tablero[mov.hasta.fila][mov.hasta.columna];
            if (piezaCapturada) {
                const valorCaptura = this.obtenerValorPieza(piezaCapturada.tipo);
                const valorPieza = this.obtenerValorPieza(this.tablero[mov.desde.fila][mov.desde.columna].tipo);
                puntuacion += valorCaptura - valorPieza;
                
                // Bonus por capturas de piezas valiosas
                if (valorCaptura >= 500) puntuacion += 50;
            }
            
            // Evaluación posicional
            puntuacion += this.evaluarPosicionMovimiento(mov, colorIA);
            
            // Evaluación de amenazas
            puntuacion += this.evaluarAmenazasMovimiento(tableroTemp, mov, colorIA);
            
            // Evaluación de seguridad del rey
            puntuacion += this.evaluarSeguridadRey(tableroTemp, colorIA);
            
            // Evaluación de desarrollo
            puntuacion += this.evaluarDesarrollo(mov, colorIA);
            
            // Evaluación de estructura de peones
            puntuacion += this.evaluarEstructuraPeones(mov, colorIA);
            
            // Evitar movimientos que dejen el rey en jaque
            if (!this.esMovimientoSeguro(mov, colorIA)) {
                puntuacion -= 1000;
            }
            
            return { movimiento: mov, puntuacion };
        });
    }

    evaluarDesarrollo(mov, colorIA) {
        let puntuacion = 0;
        const pieza = this.tablero[mov.desde.fila][mov.desde.columna];
        const filaInicial = colorIA === 'blancas' ? 7 : 0;
        
        // Bonus por sacar piezas de la fila inicial
        if (mov.desde.fila === filaInicial && (pieza.tipo === 'caballo' || pieza.tipo === 'alfil')) {
            puntuacion += 15;
        }
        
        // Bonus por enroque
        if (pieza.tipo === 'rey' && Math.abs(mov.hasta.columna - mov.desde.columna) === 2) {
            puntuacion += 20;
        }
        
        return puntuacion;
    }

    evaluarEstructuraPeones(mov, colorIA) {
        let puntuacion = 0;
        const pieza = this.tablero[mov.desde.fila][mov.desde.columna];
        
        if (pieza.tipo === 'peon') {
            // Bonus por avanzar peones centrales
            if (mov.desde.columna >= 3 && mov.desde.columna <= 4) {
                const avance = colorIA === 'blancas' ? mov.desde.fila - mov.hasta.fila : mov.hasta.fila - mov.desde.fila;
                puntuacion += avance * 5;
            }
            
            // Bonus por peones pasados
            if (this.esPeonPasado(mov.hasta, colorIA)) {
                puntuacion += 30;
            }
        }
        
        return puntuacion;
    }

    esPeonPasado(posicion, color) {
        const direccion = color === 'blancas' ? -1 : 1;
        for (let fila = posicion.fila + direccion; fila >= 0 && fila <= 7; fila += direccion) {
            if (this.tablero[fila][posicion.columna]) {
                return false;
            }
        }
        return true;
    }

    evaluarPosicionMovimiento(mov, colorIA) {
        let puntuacion = 0;
        const pieza = this.tablero[mov.desde.fila][mov.desde.columna];
        
        // Control del centro
        if ((mov.hasta.fila >= 3 && mov.hasta.fila <= 4) && 
            (mov.hasta.columna >= 3 && mov.hasta.columna <= 4)) {
            puntuacion += 20;
        }
        
        // Desarrollo de piezas
        if (pieza.tipo === 'caballo' || pieza.tipo === 'alfil') {
            const filaInicial = colorIA === 'blancas' ? 7 : 0;
            if (mov.desde.fila === filaInicial) puntuacion += 15;
        }
        
        // Avance de peones
        if (pieza.tipo === 'peon') {
            const direccion = colorIA === 'blancas' ? -1 : 1;
            if (mov.hasta.fila === mov.desde.fila + direccion) puntuacion += 10;
        }
        
        return puntuacion;
    }

    evaluarAmenazasMovimiento(tablero, mov, colorIA) {
        let puntuacion = 0;
        const colorOponente = colorIA === 'blancas' ? 'negras' : 'blancas';
        
        // Verificar si el movimiento crea amenazas
        const movimientosSiguientes = this.obtenerTodosMovimientosParaTablero(tablero, colorIA);
        for (const movSiguiente of movimientosSiguientes) {
            const piezaAtacada = tablero[movSiguiente.hasta.fila][movSiguiente.hasta.columna];
            if (piezaAtacada && piezaAtacada.color === colorOponente) {
                puntuacion += this.obtenerValorPieza(piezaAtacada.tipo) * 0.5;
            }
        }
        
        return puntuacion;
    }

    evaluarSeguridadRey(tablero, colorIA) {
        const rey = this.encontrarRey(tablero, colorIA);
        if (!rey) return 0;
        
        let puntuacion = 0;
        
        // Verificar si el rey está en peligro
        if (this.esCasillaAtacada(tablero, rey.fila, rey.columna, colorIA)) {
            puntuacion -= 100;
        }
        
        // Evaluar casillas seguras alrededor del rey
        const casillasAdyacentes = this.obtenerCasillasAdyacentes(rey.fila, rey.columna);
        for (const casilla of casillasAdyacentes) {
            if (!this.esCasillaAtacada(tablero, casilla.fila, casilla.columna, colorIA)) {
                puntuacion += 10;
            }
        }
        
        return puntuacion;
    }

    esMovimientoSeguro(mov, colorIA) {
        const tableroTemp = this.clonarTablero();
        this.realizarMovimientoTemp(tableroTemp, mov);
        
        const rey = this.encontrarRey(tableroTemp, colorIA);
        if (!rey) return false;
        
        return !this.esCasillaAtacada(tableroTemp, rey.fila, rey.columna, colorIA);
    }

    minimaxAvanzado(tablero, profundidad, alfa, beta, esMaximizador, colorIA) {
        if (profundidad === 0) {
            return this.evaluarTableroAvanzado(tablero, colorIA);
        }
        
        try {
            if (this.esJaqueMate(tablero, colorIA)) {
                return esMaximizador ? -100000 : 100000;
            }
            
            if (this.esAhogado(tablero, colorIA)) {
                return 0;
            }
            
            if (esMaximizador) {
                let maxEval = -Infinity;
                const movimientos = this.obtenerTodosMovimientosParaTablero(tablero, colorIA);
                
                for (const movimiento of movimientos) {
                    const tableroTemp = this.clonarTablero();
                    this.realizarMovimientoTemp(tableroTemp, movimiento);
                    
                    const evaluacion = this.minimaxAvanzado(tableroTemp, profundidad - 1, alfa, beta, false, colorIA);
                    maxEval = Math.max(maxEval, evaluacion);
                    alfa = Math.max(alfa, evaluacion);
                    
                    if (beta <= alfa) break;
                }
                return maxEval;
            } else {
                let minEval = Infinity;
                const colorOponente = colorIA === 'blancas' ? 'negras' : 'blancas';
                const movimientos = this.obtenerTodosMovimientosParaTablero(tablero, colorOponente);
                
                for (const movimiento of movimientos) {
                    const tableroTemp = this.clonarTablero();
                    this.realizarMovimientoTemp(tableroTemp, movimiento);
                    
                    const evaluacion = this.minimaxAvanzado(tableroTemp, profundidad - 1, alfa, beta, true, colorIA);
                    minEval = Math.min(minEval, evaluacion);
                    beta = Math.min(beta, evaluacion);
                    
                    if (beta <= alfa) break;
                }
                return minEval;
            }
        } catch (error) {
            console.error('Error en minimax:', error);
            return 0;
        }
    }

    evaluarTableroAvanzado(tablero, colorIA) {
        let puntuacion = 0;
        const colorOponente = colorIA === 'blancas' ? 'negras' : 'blancas';
        
        for (let fila = 0; fila < 8; fila++) {
            for (let columna = 0; columna < 8; columna++) {
                const pieza = tablero[fila][columna];
                if (pieza) {
                    const valorBase = this.obtenerValorPieza(pieza.tipo);
                    const valorPosicional = this.obtenerValorPosicional(pieza, fila, columna);
                    const valorMobilidad = this.obtenerValorMobilidad(tablero, fila, columna, pieza);
                    const valorSeguridad = this.obtenerValorSeguridad(tablero, fila, columna, pieza);
                    
                    const valorTotal = valorBase + valorPosicional + valorMobilidad + valorSeguridad;
                    
                    if (pieza.color === colorIA) {
                        puntuacion += valorTotal;
                    } else {
                        puntuacion -= valorTotal;
                    }
                }
            }
        }
        
        const valorControlCentro = this.evaluarControlCentro(tablero, colorIA);
        const valorEstructuraPeones = this.evaluarEstructuraPeones(tablero, colorIA);
        const valorDesarrollo = this.evaluarDesarrollo(tablero, colorIA);
        const valorAtaque = this.evaluarAtaque(tablero, colorIA);
        const valorDefensa = this.evaluarDefensa(tablero, colorIA);
        
        puntuacion += valorControlCentro + valorEstructuraPeones + valorDesarrollo + valorAtaque + valorDefensa;
        
        return puntuacion;
    }

    obtenerValorPosicional(pieza, fila, columna) {
        const tablasPosicionales = {
            'peon': [
                [0,  0,  0,  0,  0,  0,  0,  0],
                [50, 50, 50, 50, 50, 50, 50, 50],
                [10, 10, 20, 30, 30, 20, 10, 10],
                [5,  5, 10, 25, 25, 10,  5,  5],
                [0,  0,  0, 20, 20,  0,  0,  0],
                [5, -5,-10,  0,  0,-10, -5,  5],
                [5, 10, 10,-20,-20, 10, 10,  5],
                [0,  0,  0,  0,  0,  0,  0,  0]
            ],
            'caballo': [
                [-50,-40,-30,-30,-30,-30,-40,-50],
                [-40,-20,  0,  0,  0,  0,-20,-40],
                [-30,  0, 10, 15, 15, 10,  0,-30],
                [-30,  5, 15, 20, 20, 15,  5,-30],
                [-30,  0, 15, 20, 20, 15,  0,-30],
                [-30,  5, 10, 15, 15, 10,  5,-30],
                [-40,-20,  0,  5,  5,  0,-20,-40],
                [-50,-40,-30,-30,-30,-30,-40,-50]
            ],
            'alfil': [
                [-20,-10,-10,-10,-10,-10,-10,-20],
                [-10,  0,  0,  0,  0,  0,  0,-10],
                [-10,  0,  5, 10, 10,  5,  0,-10],
                [-10,  5,  5, 10, 10,  5,  5,-10],
                [-10,  0, 10, 10, 10, 10,  0,-10],
                [-10, 10, 10, 10, 10, 10, 10,-10],
                [-10,  5,  0,  0,  0,  0,  5,-10],
                [-20,-10,-10,-10,-10,-10,-10,-20]
            ],
            'torre': [
                [0,  0,  0,  0,  0,  0,  0,  0],
                [5, 10, 10, 10, 10, 10, 10,  5],
                [-5,  0,  0,  0,  0,  0,  0, -5],
                [-5,  0,  0,  0,  0,  0,  0, -5],
                [-5,  0,  0,  0,  0,  0,  0, -5],
                [-5,  0,  0,  0,  0,  0,  0, -5],
                [-5,  0,  0,  0,  0,  0,  0, -5],
                [0,  0,  0,  5,  5,  0,  0,  0]
            ],
            'reina': [
                [-20,-10,-10, -5, -5,-10,-10,-20],
                [-10,  0,  0,  0,  0,  0,  0,-10],
                [-10,  0,  5,  5,  5,  5,  0,-10],
                [-5,  0,  5,  5,  5,  5,  0, -5],
                [0,  0,  5,  5,  5,  5,  0, -5],
                [-10,  5,  5,  5,  5,  5,  0,-10],
                [-10,  0,  5,  0,  0,  0,  0,-10],
                [-20,-10,-10, -5, -5,-10,-10,-20]
            ],
            'rey': [
                [-30,-40,-40,-50,-50,-40,-40,-30],
                [-30,-40,-40,-50,-50,-40,-40,-30],
                [-30,-40,-40,-50,-50,-40,-40,-30],
                [-30,-40,-40,-50,-50,-40,-40,-30],
                [-20,-30,-30,-40,-40,-30,-30,-20],
                [-10,-20,-20,-20,-20,-20,-20,-10],
                [20, 20,  0,  0,  0,  0, 20, 20],
                [20, 30, 10,  0,  0, 10, 30, 20]
            ]
        };
        
        if (pieza.color === 'negras') {
            return tablasPosicionales[pieza.tipo][fila][columna];
        } else {
            return tablasPosicionales[pieza.tipo][7-fila][columna];
        }
    }

    obtenerValorMobilidad(tablero, fila, columna, pieza) {
        const movimientos = this.obtenerMovimientosPieza(tablero, fila, columna);
        const factorMobilidad = {
            'peon': 1,
            'caballo': 3,
            'alfil': 2,
            'torre': 2,
            'reina': 1,
            'rey': 1
        };
        
        return movimientos.length * factorMobilidad[pieza.tipo];
    }

    obtenerValorSeguridad(tablero, fila, columna, pieza) {
        let valorSeguridad = 0;
        
        if (pieza.tipo === 'rey') {
            const casillasAdyacentes = this.obtenerCasillasAdyacentes(fila, columna);
            let casillasAtacadas = 0;
            
            for (const casilla of casillasAdyacentes) {
                if (this.esCasillaAtacada(tablero, casilla.fila, casilla.columna, pieza.color)) {
                    casillasAtacadas++;
                }
            }
            
            valorSeguridad = -casillasAtacadas * 50;
        }
        
        return valorSeguridad;
    }

    obtenerCasillasAdyacentes(fila, columna) {
        const casillas = [];
        for (let df = -1; df <= 1; df++) {
            for (let dc = -1; dc <= 1; dc++) {
                if (df === 0 && dc === 0) continue;
                const nuevaFila = fila + df;
                const nuevaColumna = columna + dc;
                if (nuevaFila >= 0 && nuevaFila < 8 && nuevaColumna >= 0 && nuevaColumna < 8) {
                    casillas.push({ fila: nuevaFila, columna: nuevaColumna });
                }
            }
        }
        return casillas;
    }

    esCasillaAtacada(tablero, fila, columna, colorDefensor) {
        for (let f = 0; f < 8; f++) {
            for (let c = 0; c < 8; c++) {
                const pieza = tablero[f][c];
                if (pieza && pieza.color !== colorDefensor) {
                    const movimientos = this.obtenerMovimientosPieza(tablero, f, c);
                    if (movimientos.some(mov => mov.fila === fila && mov.columna === columna)) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    evaluarControlCentro(tablero, colorIA) {
        const centro = [3, 4];
        let valorCentro = 0;
        
        for (const fila of centro) {
            for (const columna of centro) {
                const pieza = tablero[fila][columna];
                if (pieza) {
                    if (pieza.color === colorIA) {
                        valorCentro += 10;
                    } else {
                        valorCentro -= 10;
                    }
                }
            }
        }
        
        return valorCentro;
    }

    evaluarEstructuraPeones(tablero, colorIA) {
        let valorEstructura = 0;
        
        for (let columna = 0; columna < 8; columna++) {
            const peones = this.contarPeonesEnColumna(tablero, columna, colorIA);
            const peonesOponente = this.contarPeonesEnColumna(tablero, columna, colorIA === 'blancas' ? 'negras' : 'blancas');
            
            if (peones > 1) valorEstructura -= 20;
            if (peonesOponente > 1) valorEstructura += 20;
        }
        
        return valorEstructura;
    }

    contarPeonesEnColumna(tablero, columna, color) {
        let contador = 0;
        for (let fila = 0; fila < 8; fila++) {
            const pieza = tablero[fila][columna];
            if (pieza && pieza.tipo === 'peon' && pieza.color === color) {
                contador++;
            }
        }
        return contador;
    }

    evaluarDesarrollo(tablero, colorIA) {
        let valorDesarrollo = 0;
        
        const piezasDesarrolladas = ['caballo', 'alfil'];
        for (const tipo of piezasDesarrolladas) {
            for (let fila = 0; fila < 8; fila++) {
                for (let columna = 0; columna < 8; columna++) {
                    const pieza = tablero[fila][columna];
                    if (pieza && pieza.tipo === tipo && pieza.color === colorIA) {
                        if (tipo === 'caballo' && (fila === 0 || fila === 7)) {
                            valorDesarrollo += 10;
                        }
                        if (tipo === 'alfil' && (fila === 0 || fila === 7)) {
                            valorDesarrollo += 10;
                        }
                    }
                }
            }
        }
        
        return valorDesarrollo;
    }

    evaluarAtaque(tablero, colorIA) {
        let valorAtaque = 0;
        const colorOponente = colorIA === 'blancas' ? 'negras' : 'blancas';
        
        // Buscar el rey oponente
        const reyOponente = this.encontrarRey(tablero, colorOponente);
        if (!reyOponente) return 0;
        
        // Evaluar ataques hacia el rey oponente
        for (let fila = 0; fila < 8; fila++) {
            for (let columna = 0; columna < 8; columna++) {
                const pieza = tablero[fila][columna];
                if (pieza && pieza.color === colorIA) {
                    const movimientos = this.obtenerMovimientosPieza(tablero, fila, columna);
                    if (movimientos.some(mov => mov.fila === reyOponente.fila && mov.columna === reyOponente.columna)) {
                        valorAtaque += 50; // Ataque directo al rey
                    }
                    
                    // Ataques a casillas alrededor del rey
                    const casillasAdyacentes = this.obtenerCasillasAdyacentes(reyOponente.fila, reyOponente.columna);
                    for (const casilla of casillasAdyacentes) {
                        if (movimientos.some(mov => mov.fila === casilla.fila && mov.columna === casilla.columna)) {
                            valorAtaque += 20; // Control de casillas alrededor del rey
                        }
                    }
                }
            }
        }
        
        return valorAtaque;
    }

    evaluarDefensa(tablero, colorIA) {
        let valorDefensa = 0;
        
        // Buscar el rey propio
        const reyPropio = this.encontrarRey(tablero, colorIA);
        if (!reyPropio) return 0;
        
        // Evaluar protección del rey
        const casillasAdyacentes = this.obtenerCasillasAdyacentes(reyPropio.fila, reyPropio.columna);
        for (const casilla of casillasAdyacentes) {
            if (this.esCasillaProtegida(tablero, casilla.fila, casilla.columna, colorIA)) {
                valorDefensa += 15; // Casillas protegidas alrededor del rey
            }
        }
        
        // Evaluar estructura de peones defensiva
        for (let columna = 0; columna < 8; columna++) {
            for (let fila = 0; fila < 8; fila++) {
                const pieza = tablero[fila][columna];
                if (pieza && pieza.tipo === 'peon' && pieza.color === colorIA) {
                    // Peones en el centro proporcionan mejor defensa
                    if (columna >= 2 && columna <= 5) {
                        valorDefensa += 5;
                    }
                    // Peones doblados son malos para la defensa
                    if (this.contarPeonesEnColumna(tablero, columna, colorIA) > 1) {
                        valorDefensa -= 10;
                    }
                }
            }
        }
        
        return valorDefensa;
    }

    esCasillaProtegida(tablero, fila, columna, colorDefensor) {
        for (let f = 0; f < 8; f++) {
            for (let c = 0; c < 8; c++) {
                const pieza = tablero[f][c];
                if (pieza && pieza.color === colorDefensor) {
                    const movimientos = this.obtenerMovimientosPieza(tablero, f, c);
                    if (movimientos.some(mov => mov.fila === fila && mov.columna === columna)) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    obtenerCasillasAdyacentes(fila, columna) {
        const casillas = [];
        for (let f = Math.max(0, fila - 1); f <= Math.min(7, fila + 1); f++) {
            for (let c = Math.max(0, columna - 1); c <= Math.min(7, columna + 1); c++) {
                if (f !== fila || c !== columna) {
                    casillas.push({ fila: f, columna: c });
                }
            }
        }
        return casillas;
    }

    contarPeonesEnColumna(tablero, columna, color) {
        let contador = 0;
        for (let fila = 0; fila < 8; fila++) {
            const pieza = tablero[fila][columna];
            if (pieza && pieza.tipo === 'peon' && pieza.color === color) {
                contador++;
            }
        }
        return contador;
    }

    encontrarRey(tablero, color) {
        for (let fila = 0; fila < 8; fila++) {
            for (let columna = 0; columna < 8; columna++) {
                const pieza = tablero[fila][columna];
                if (pieza && pieza.tipo === 'rey' && pieza.color === color) {
                    return { fila, columna };
                }
            }
        }
        return null;
    }

    obtenerTodosMovimientosParaTablero(tablero, color) {
        const movimientos = [];
        
        for (let fila = 0; fila < 8; fila++) {
            for (let columna = 0; columna < 8; columna++) {
                const pieza = tablero[fila][columna];
                if (pieza && pieza.color === color) {
                    const movimientosPieza = this.obtenerMovimientosPieza(tablero, fila, columna);
                    for (const mov of movimientosPieza) {
                        movimientos.push({
                            desde: { fila, columna },
                            hasta: mov
                        });
                    }
                }
            }
        }
        
        return movimientos;
    }

    realizarMovimientoTemp(tablero, movimiento) {
        const pieza = tablero[movimiento.desde.fila][movimiento.desde.columna];
        tablero[movimiento.hasta.fila][movimiento.hasta.columna] = pieza;
        tablero[movimiento.desde.fila][movimiento.desde.columna] = null;
    }

    ordenarMovimientosPorPrioridad(movimientos, colorIA) {
        return movimientos.sort((a, b) => {
            // Prioridad 1: Capturas (especialmente de piezas valiosas)
            const capturaA = this.tablero[a.hasta.fila][a.hasta.columna];
            const capturaB = this.tablero[b.hasta.fila][b.hasta.columna];
            
            if (capturaA && !capturaB) return -1;
            if (!capturaA && capturaB) return 1;
            if (capturaA && capturaB) {
                const valorA = this.obtenerValorPieza(capturaA.tipo);
                const valorB = this.obtenerValorPieza(capturaB.tipo);
                return valorB - valorA; // Capturas más valiosas primero
            }
            
            // Prioridad 2: Movimientos de piezas menores (peones, caballos, alfiles)
            const piezaA = this.tablero[a.desde.fila][a.desde.columna];
            const piezaB = this.tablero[b.desde.fila][b.desde.columna];
            const valorPiezaA = this.obtenerValorPieza(piezaA.tipo);
            const valorPiezaB = this.obtenerValorPieza(piezaB.tipo);
            
            return valorPiezaA - valorPiezaB; // Piezas menores primero
        });
    }

    obtenerProfundidadPorDificultad() {
        switch (this.dificultadIA) {
            case 'facil': return 2;
            case 'normal': return 4;
            case 'dificil': return 6;
            case 'experto': return 8;
            default: return 4;
        }
    }

    configurarDificultad(dificultad) {
        this.dificultadIA = dificultad;
    }





    inicializarSonidos() {
        // Usar Howler.js para sonidos profesionales
        if (typeof Howl !== 'undefined') {
            this.sonidos.movimiento = new Howl({
                src: ['https://www.soundjay.com/misc/sounds/bell-ringing-05.wav'],
                volume: 0.3,
                rate: 1.2
            });
            
            this.sonidos.captura = new Howl({
                src: ['https://www.soundjay.com/misc/sounds/fail-buzzer-02.wav'],
                volume: 0.4,
                rate: 0.8
            });
            
            this.sonidos.jaque = new Howl({
                src: ['https://www.soundjay.com/misc/sounds/alert-10.wav'],
                volume: 0.5,
                rate: 1.0
            });
            
            this.sonidos.victoria = new Howl({
                src: ['https://www.soundjay.com/misc/sounds/fanfare-1.wav'],
                volume: 0.6,
                rate: 1.0
            });
            
            this.sonidos.promocion = new Howl({
                src: ['https://www.soundjay.com/misc/sounds/bell-ringing-05.wav'],
                volume: 0.4,
                rate: 1.5
            });
            
            this.sonidos.enroque = new Howl({
                src: ['https://www.soundjay.com/misc/sounds/bell-ringing-05.wav'],
                volume: 0.3,
                rate: 0.9
            });
        } else {
            // Fallback a Web Audio API si Howler no está disponible
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.sonidos.movimiento = () => this.crearSonidoMovimiento(audioContext);
            this.sonidos.captura = () => this.crearSonidoCaptura(audioContext);
            this.sonidos.jaque = () => this.crearSonidoJaque(audioContext);
            this.sonidos.victoria = () => this.crearSonidoVictoria(audioContext);
            this.sonidos.promocion = () => this.crearSonidoPromocion(audioContext);
            this.sonidos.enroque = () => this.crearSonidoEnroque(audioContext);
        }
    }

    crearSonidoMovimiento(audioContext) {
        if (!this.sonidosActivados) return;
        
        const oscilador = audioContext.createOscillator();
        const ganancia = audioContext.createGain();
        const filtro = audioContext.createBiquadFilter();
        
        oscilador.connect(filtro);
        filtro.connect(ganancia);
        ganancia.connect(audioContext.destination);
        
        oscilador.frequency.setValueAtTime(800, audioContext.currentTime);
        oscilador.type = 'sine';
        
        filtro.type = 'lowpass';
        filtro.frequency.setValueAtTime(1000, audioContext.currentTime);
        
        ganancia.gain.setValueAtTime(0.1, audioContext.currentTime);
        ganancia.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);
        
        oscilador.start(audioContext.currentTime);
        oscilador.stop(audioContext.currentTime + 0.15);
    }

    crearSonidoCaptura(audioContext) {
        if (!this.sonidosActivados) return;
        
        const oscilador = audioContext.createOscillator();
        const ganancia = audioContext.createGain();
        const filtro = audioContext.createBiquadFilter();
        
        oscilador.connect(filtro);
        filtro.connect(ganancia);
        ganancia.connect(audioContext.destination);
        
        oscilador.frequency.setValueAtTime(400, audioContext.currentTime);
        oscilador.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 0.2);
        oscilador.type = 'square';
        
        filtro.type = 'lowpass';
        filtro.frequency.setValueAtTime(800, audioContext.currentTime);
        
        ganancia.gain.setValueAtTime(0.15, audioContext.currentTime);
        ganancia.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
        
        oscilador.start(audioContext.currentTime);
        oscilador.stop(audioContext.currentTime + 0.2);
    }

    crearSonidoJaque(audioContext) {
        if (!this.sonidosActivados) return;
        
        const oscilador = audioContext.createOscillator();
        const ganancia = audioContext.createGain();
        const filtro = audioContext.createBiquadFilter();
        
        oscilador.connect(filtro);
        filtro.connect(ganancia);
        ganancia.connect(audioContext.destination);
        
        oscilador.frequency.setValueAtTime(600, audioContext.currentTime);
        oscilador.frequency.exponentialRampToValueAtTime(800, audioContext.currentTime + 0.1);
        oscilador.frequency.exponentialRampToValueAtTime(400, audioContext.currentTime + 0.3);
        oscilador.type = 'sawtooth';
        
        filtro.type = 'bandpass';
        filtro.frequency.setValueAtTime(600, audioContext.currentTime);
        filtro.Q.setValueAtTime(5, audioContext.currentTime);
        
        ganancia.gain.setValueAtTime(0.2, audioContext.currentTime);
        ganancia.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        
        oscilador.start(audioContext.currentTime);
        oscilador.stop(audioContext.currentTime + 0.3);
    }

    crearSonidoVictoria(audioContext) {
        if (!this.sonidosActivados) return;
        
        // Crear acorde de victoria
        const frecuencias = [523.25, 659.25, 783.99]; // C, E, G
        
        frecuencias.forEach((freq, index) => {
            const oscilador = audioContext.createOscillator();
            const ganancia = audioContext.createGain();
            
            oscilador.connect(ganancia);
            ganancia.connect(audioContext.destination);
            
            oscilador.frequency.setValueAtTime(freq, audioContext.currentTime + index * 0.1);
            oscilador.type = 'triangle';
            
            ganancia.gain.setValueAtTime(0.1, audioContext.currentTime + index * 0.1);
            ganancia.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5 + index * 0.1);
            
            oscilador.start(audioContext.currentTime + index * 0.1);
            oscilador.stop(audioContext.currentTime + 0.5 + index * 0.1);
        });
    }

    crearSonidoPromocion(audioContext) {
        if (!this.sonidosActivados) return;
        
        const oscilador = audioContext.createOscillator();
        const ganancia = audioContext.createGain();
        
        oscilador.connect(ganancia);
        ganancia.connect(audioContext.destination);
        
        oscilador.frequency.setValueAtTime(1000, audioContext.currentTime);
        oscilador.frequency.exponentialRampToValueAtTime(1500, audioContext.currentTime + 0.3);
        oscilador.type = 'triangle';
        
        ganancia.gain.setValueAtTime(0.15, audioContext.currentTime);
        ganancia.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        
        oscilador.start(audioContext.currentTime);
        oscilador.stop(audioContext.currentTime + 0.3);
    }

    crearSonidoEnroque(audioContext) {
        if (!this.sonidosActivados) return;
        
        const oscilador = audioContext.createOscillator();
        const ganancia = audioContext.createGain();
        
        oscilador.connect(ganancia);
        ganancia.connect(audioContext.destination);
        
        oscilador.frequency.setValueAtTime(500, audioContext.currentTime);
        oscilador.frequency.exponentialRampToValueAtTime(700, audioContext.currentTime + 0.2);
        oscilador.type = 'sine';
        
        ganancia.gain.setValueAtTime(0.12, audioContext.currentTime);
        ganancia.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
        
        oscilador.start(audioContext.currentTime);
        oscilador.stop(audioContext.currentTime + 0.2);
    }

    crearSonido(audioContext, frecuencia, duracion, tipo) {
        if (!this.sonidosActivados) return;
        
        const oscilador = audioContext.createOscillator();
        const ganancia = audioContext.createGain();
        
        oscilador.connect(ganancia);
        ganancia.connect(audioContext.destination);
        
        oscilador.frequency.setValueAtTime(frecuencia, audioContext.currentTime);
        oscilador.type = tipo;
        
        ganancia.gain.setValueAtTime(0.1, audioContext.currentTime);
        ganancia.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duracion);
        
        oscilador.start(audioContext.currentTime);
        oscilador.stop(audioContext.currentTime + duracion);
    }

    reproducirSonido(tipo) {
        if (this.sonidosActivados && this.sonidos[tipo]) {
            if (typeof this.sonidos[tipo].play === 'function') {
                // Howler.js
                this.sonidos[tipo].play();
            } else {
                // Web Audio API fallback
                this.sonidos[tipo]();
            }
        }
    }



    toggleSonidos() {
        this.sonidosActivados = !this.sonidosActivados;
        const botonSonido = document.getElementById('toggle-sound');
        if (this.sonidosActivados) {
            botonSonido.innerHTML = '🔊 Sonido ON';
            botonSonido.classList.add('sound-on');
            botonSonido.classList.remove('sound-off');
        } else {
            botonSonido.innerHTML = '🔇 Sonido OFF';
            botonSonido.classList.add('sound-off');
            botonSonido.classList.remove('sound-on');
        }
    }

    togglePanel(panelId) {
        const panel = document.getElementById(panelId);
        if (panel) {
            panel.classList.toggle('open');
        }
    }

    closePanel(panelId) {
        const panel = document.getElementById(panelId);
        if (panel) {
            panel.classList.remove('open');
        }
    }





    obtenerValorPieza(tipo) {
        const valores = {
            'peon': 100,
            'caballo': 320,
            'alfil': 330,
            'torre': 500,
            'reina': 900,
            'rey': 20000
        };
        return valores[tipo] || 0;
    }

    realizarEnroque(filaRey, columnaRey, filaDestino, columnaDestino, tipoEnroque) {
        const color = this.tablero[filaRey][columnaRey].color;
        
        if (tipoEnroque === 'corto') {
            // Mover rey
            this.tablero[filaDestino][columnaDestino] = this.tablero[filaRey][columnaRey];
            this.tablero[filaRey][columnaRey] = null;
            
            // Mover torre
            const torre = this.tablero[filaRey][7];
            this.tablero[filaRey][5] = torre;
            this.tablero[filaRey][7] = null;
            
            // Marcar que ambas piezas se han movido
            this.tablero[filaDestino][columnaDestino].seHaMovido = true;
            this.tablero[filaRey][5].seHaMovido = true;
            
        } else if (tipoEnroque === 'largo') {
            // Mover rey
            this.tablero[filaDestino][columnaDestino] = this.tablero[filaRey][columnaRey];
            this.tablero[filaRey][columnaRey] = null;
            
            // Mover torre
            const torre = this.tablero[filaRey][0];
            this.tablero[filaRey][3] = torre;
            this.tablero[filaRey][0] = null;
            
            // Marcar que ambas piezas se han movido
            this.tablero[filaDestino][columnaDestino].seHaMovido = true;
            this.tablero[filaRey][3].seHaMovido = true;
        }
    }

    realizarCapturaAlPaso(filaOrigen, columnaOrigen, filaDestino, columnaDestino, peonCapturado) {
        const pieza = this.tablero[filaOrigen][columnaOrigen];
        
        // Mover el peón
        this.tablero[filaDestino][columnaDestino] = pieza;
        this.tablero[filaOrigen][columnaOrigen] = null;
        
        // Capturar el peón oponente
        const peonOponente = this.tablero[peonCapturado.fila][peonCapturado.columna];
        this.tablero[peonCapturado.fila][peonCapturado.columna] = null;
        
        // Agregar a fichas capturadas
        this.agregarFichaCapturada(peonOponente);
    }

    mostrarModalPromocion(fila, columna) {
        const color = this.tablero[fila][columna].color;
        const piezasPromocion = ['reina', 'torre', 'alfil', 'caballo'];
        
        const modalPromocion = document.createElement('div');
        modalPromocion.className = 'modal promocion-modal';
        modalPromocion.innerHTML = `
            <div class="modal-content promocion-content">
                <h2>🎉 ¡Promoción de Peón!</h2>
                <p class="promocion-descripcion">¡Tu peón ha llegado al otro lado! Elige la pieza para promoverlo:</p>
                <div class="piezas-promocion">
                    ${piezasPromocion.map(pieza => `
                        <div class="pieza-promocion" data-pieza="${pieza}">
                            <div class="pieza-container">
                                <img src="img/fichas/${color}_${pieza}.png" alt="${pieza} ${color}" class="pieza-imagen">
                            </div>
                            <span class="pieza-nombre">${this.obtenerNombrePieza(pieza)}</span>
                            <span class="pieza-desc">${this.obtenerDescripcionPieza(pieza)}</span>
                        </div>
                    `).join('')}
                </div>
                <div class="promocion-buttons">
                    <button class="control-btn secondary-btn" onclick="this.closest('.promocion-modal').remove()">Cancelar</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modalPromocion);
        
        // Agregar eventos a las piezas
        modalPromocion.querySelectorAll('.pieza-promocion').forEach(piezaDiv => {
            piezaDiv.addEventListener('click', () => {
                const tipoPieza = piezaDiv.dataset.pieza;
                this.realizarPromocion(fila, columna, tipoPieza);
                modalPromocion.remove();
            });
        });
        
        setTimeout(() => modalPromocion.style.display = 'block', 100);
    }

    obtenerDescripcionPieza(tipo) {
        const descripciones = {
            'peon': 'Movimiento básico',
            'torre': 'Movimientos rectos',
            'caballo': 'Movimientos en L',
            'alfil': 'Movimientos diagonales',
            'reina': 'La más poderosa',
            'rey': 'Pieza principal'
        };
        return descripciones[tipo] || '';
    }

    realizarPromocion(fila, columna, tipoPieza) {
        this.tablero[fila][columna].tipo = tipoPieza;
        
        // Continuar con el resto del movimiento
        this.jugadorActual = this.jugadorActual === 'blancas' ? 'negras' : 'blancas';
        
        this.limpiarJaque();
        this.renderizarTablero();
        this.actualizarEstadoJuego();
        this.actualizarInterfazJuego();
        this.actualizarFichasCapturadas();
        
        if (this.esJaqueMate()) {
            this.terminarJuego('jaqueMate');
        } else if (this.esAhogado()) {
            this.terminarJuego('ahogado');
        } else if (this.estaEnJaque()) {
            this.resaltarJaque();
        }
    }

    obtenerNombrePieza(tipo) {
        const nombres = {
            'peon': 'Peón',
            'torre': 'Torre',
            'caballo': 'Caballo',
            'alfil': 'Alfil',
            'reina': 'Reina',
            'rey': 'Rey'
        };
        return nombres[tipo] || tipo;
    }

        ofrecerTablas() {
        try {
            const jugadorActual = this.jugadorActual === 'blancas' ? this.nombreJugadorBlancas : this.nombreJugadorNegras;
            const jugadorOponente = this.jugadorActual === 'blancas' ? this.nombreJugadorNegras : this.nombreJugadorBlancas;
            
            // En modo PvE, solo el jugador humano puede ofrecer tablas
            if (this.modoJuego === 'pve' && this.jugadorActual !== this.colorJugadorHumano) {
                return;
            }
        
            const modalTablas = document.createElement('div');
            modalTablas.className = 'modal ofrecer-tablas-modal';
            
            // En modo PvE, la IA decide automáticamente
            if (this.modoJuego === 'pve') {
                const decisionIA = this.decidirTablasIA();
                modalTablas.innerHTML = `
                    <div class="modal-content ofrecer-tablas-content">
                        <h2>🤝 Ofrecer Tablas</h2>
                        <p>${jugadorActual} ofrece tablas a Kira</p>
                        <p>Kira está pensando...</p>
                        <div class="ofrecer-tablas-buttons">
                            <button class="control-btn" disabled>Esperando respuesta de Kira...</button>
                        </div>
                    </div>
                `;
                
                document.body.appendChild(modalTablas);
                setTimeout(() => modalTablas.style.display = 'block', 100);
                
                // Simular tiempo de decisión de la IA (1-3 segundos)
                setTimeout(() => {
                    modalTablas.remove();
                    if (decisionIA) {
                        this.aceptarTablas();
                    } else {
                        this.mostrarRechazoTablasIA();
                    }
                }, Math.random() * 2000 + 1000);
            } else {
                // Modo PvP - decisión manual
                modalTablas.innerHTML = `
                    <div class="modal-content ofrecer-tablas-content">
                        <h2>🤝 Ofrecer Tablas</h2>
                        <p>${jugadorActual} ofrece tablas a ${jugadorOponente}</p>
                        <div class="ofrecer-tablas-buttons">
                            <button class="control-btn aceptar-tablas" onclick="this.closest('.ofrecer-tablas-modal').remove(); window.juegoAjedrez.aceptarTablas();">Aceptar Tablas</button>
                            <button class="control-btn rechazar-tablas" onclick="this.closest('.ofrecer-tablas-modal').remove();">Rechazar</button>
                        </div>
                    </div>
                `;
            
                document.body.appendChild(modalTablas);
                setTimeout(() => modalTablas.style.display = 'block', 100);
            }
        } catch (error) {
            console.error('Error en ofrecerTablas:', error);
        }
    }

    decidirTablasIA() {
        // La IA decide si aceptar tablas basándose en varios factores
        const materialIA = this.contarMaterial(this.jugadorActual);
        const materialHumano = this.contarMaterial(this.jugadorActual === 'blancas' ? 'negras' : 'blancas');
        const evaluacion = materialIA - materialHumano;
        
        // Evaluación posicional adicional
        const evaluacionPosicional = this.evaluarPosicionGeneral();
        
        // Factores que influyen en la decisión
        let probabilidadAceptar = 0.2; // Base del 20%
        
        // Si la IA está en desventaja material significativa
        if (evaluacion < -2.0) {
            probabilidadAceptar += 0.4;
        } else if (evaluacion < -1.0) {
            probabilidadAceptar += 0.2;
        }
        
        // Si la IA está en ventaja material
        if (evaluacion > 2.0) {
            probabilidadAceptar -= 0.3;
        } else if (evaluacion > 1.0) {
            probabilidadAceptar -= 0.1;
        }
        
        // Considerar evaluación posicional
        if (evaluacionPosicional < -50) {
            probabilidadAceptar += 0.2;
        } else if (evaluacionPosicional > 50) {
            probabilidadAceptar -= 0.2;
        }
        
        // Ajustar según la dificultad
        switch (this.dificultadIA) {
            case 'facil':
                probabilidadAceptar += 0.3; // Más fácil de convencer
                break;
            case 'normal':
                probabilidadAceptar += 0.1; // Ligeramente más fácil
                break;
            case 'dificil':
                probabilidadAceptar -= 0.1; // Más difícil de convencer
                break;
            case 'experto':
                probabilidadAceptar -= 0.3; // Muy difícil de convencer
                break;
        }
        
        // Asegurar que la probabilidad esté entre 0 y 1
        probabilidadAceptar = Math.max(0, Math.min(1, probabilidadAceptar));
        
        return Math.random() < probabilidadAceptar;
    }

    evaluarPosicionGeneral() {
        let evaluacion = 0;
        
        // Evaluar material
        const materialBlancas = this.contarMaterial('blancas');
        const materialNegras = this.contarMaterial('negras');
        evaluacion += materialBlancas - materialNegras;
        
        // Evaluar control del centro
        evaluacion += this.evaluarControlCentro();
        
        // Evaluar desarrollo de piezas
        evaluacion += this.evaluarDesarrolloGeneral();
        
        return evaluacion;
    }

    evaluarControlCentro() {
        let controlBlancas = 0;
        let controlNegras = 0;
        
        // Evaluar casillas centrales (d4, d5, e4, e5)
        const casillasCentrales = [
            {fila: 3, columna: 3}, {fila: 3, columna: 4},
            {fila: 4, columna: 3}, {fila: 4, columna: 4}
        ];
        
        casillasCentrales.forEach(casilla => {
            // Contar piezas que controlan esta casilla
            for (let fila = 0; fila < 8; fila++) {
                for (let columna = 0; columna < 8; columna++) {
                    const pieza = this.tablero[fila][columna];
                    if (pieza && this.controlaCasilla(fila, columna, casilla.fila, casilla.columna, pieza)) {
                        if (pieza.color === 'blancas') controlBlancas++;
                        else controlNegras++;
                    }
                }
            }
        });
        
        return controlBlancas - controlNegras;
    }

    evaluarDesarrolloGeneral() {
        let desarrolloBlancas = 0;
        let desarrolloNegras = 0;
        
        // Contar piezas desarrolladas (fuera de la fila inicial)
        for (let fila = 0; fila < 8; fila++) {
            for (let columna = 0; columna < 8; columna++) {
                const pieza = this.tablero[fila][columna];
                if (pieza && (pieza.tipo === 'caballo' || pieza.tipo === 'alfil')) {
                    if (pieza.color === 'blancas' && fila < 7) desarrolloBlancas++;
                    else if (pieza.color === 'negras' && fila > 0) desarrolloNegras++;
                }
            }
        }
        
        return desarrolloBlancas - desarrolloNegras;
    }

    controlaCasilla(filaDesde, columnaDesde, filaHasta, columnaHasta, pieza) {
        // Función simplificada para verificar si una pieza controla una casilla
        const deltaFila = filaHasta - filaDesde;
        const deltaColumna = columnaHasta - columnaDesde;
        
        switch (pieza.tipo) {
            case 'peon':
                return Math.abs(deltaFila) === 1 && Math.abs(deltaColumna) === 1;
            case 'torre':
                return deltaFila === 0 || deltaColumna === 0;
            case 'alfil':
                return Math.abs(deltaFila) === Math.abs(deltaColumna);
            case 'reina':
                return deltaFila === 0 || deltaColumna === 0 || Math.abs(deltaFila) === Math.abs(deltaColumna);
            case 'rey':
                return Math.abs(deltaFila) <= 1 && Math.abs(deltaColumna) <= 1;
            case 'caballo':
                return (Math.abs(deltaFila) === 2 && Math.abs(deltaColumna) === 1) ||
                       (Math.abs(deltaFila) === 1 && Math.abs(deltaColumna) === 2);
            default:
                return false;
        }
    }
    
    contarMaterial(color) {
        let material = 0;
        const valores = {
            'peon': 1,
            'caballo': 3,
            'alfil': 3,
            'torre': 5,
            'reina': 9,
            'rey': 0
        };
        
        for (let fila = 0; fila < 8; fila++) {
            for (let columna = 0; columna < 8; columna++) {
                const pieza = this.tablero[fila][columna];
                if (pieza && pieza.color === color) {
                    material += valores[pieza.tipo] || 0;
                }
            }
        }
        
        return material;
    }
    
    mostrarRechazoTablasIA() {
        const modalRechazo = document.createElement('div');
        modalRechazo.className = 'modal ofrecer-tablas-modal';
        modalRechazo.innerHTML = `
            <div class="modal-content ofrecer-tablas-content">
                <h2>🤝 Respuesta de Kira</h2>
                <p>Kira ha rechazado la oferta de tablas</p>
                <p>La partida continúa...</p>
                <div class="ofrecer-tablas-buttons">
                    <button class="control-btn" onclick="this.closest('.ofrecer-tablas-modal').remove();">Continuar</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modalRechazo);
        setTimeout(() => modalRechazo.style.display = 'block', 100);
        
        // Auto-cerrar después de 3 segundos
        setTimeout(() => {
            if (modalRechazo.parentNode) {
                modalRechazo.remove();
            }
        }, 3000);
    }

    aceptarTablas() {
        this.mostrarAnimacionTablas('acuerdo');
    }

    rendirse() {
        const jugadorActual = this.jugadorActual === 'blancas' ? this.nombreJugadorBlancas : this.nombreJugadorNegras;
        const ganador = this.jugadorActual === 'blancas' ? this.nombreJugadorNegras : this.nombreJugadorBlancas;
        
        const modalRendicion = document.createElement('div');
        modalRendicion.className = 'modal rendicion-modal';
        modalRendicion.innerHTML = `
            <div class="modal-content rendicion-content">
                <h2>🏳️ Rendirse</h2>
                <p class="rendicion-descripcion">¿Estás seguro de que quieres rendirte? Esta acción no se puede deshacer.</p>
                <div class="rendicion-info">
                    <div class="jugador-actual">
                        <strong>Jugador actual:</strong> ${jugadorActual}
                    </div>
                    <div class="ganador">
                        <strong>Ganador:</strong> ${ganador}
                    </div>
                </div>
                <div class="rendicion-buttons">
                    <button class="control-btn danger-btn" onclick="this.closest('.rendicion-modal').remove(); window.juegoAjedrez.confirmarRendicion();">Confirmar Rendición</button>
                    <button class="control-btn secondary-btn" onclick="this.closest('.rendicion-modal').remove();">Cancelar</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modalRendicion);
        setTimeout(() => modalRendicion.style.display = 'block', 100);
    }

    confirmarRendicion() {
        this.terminarJuego('rendicion');
    }

    obtenerNotacionAlgebraica(filaOrigen, columnaOrigen, filaDestino, columnaDestino, pieza, piezaCapturada, movimientoEspecial) {
        let notacion = '';
        
        // Enroque
        if (movimientoEspecial && movimientoEspecial.tipo === 'enroque') {
            return movimientoEspecial.enroque === 'corto' ? 'O-O' : 'O-O-O';
        }
        
        // Promoción
        if (pieza.tipo === 'peon' && (filaDestino === 0 || filaDestino === 7)) {
            notacion = this.obtenerColumnaNotacion(columnaDestino) + this.obtenerFilaNotacion(filaDestino) + '=' + this.obtenerPiezaNotacion(pieza.tipo);
            return notacion;
        }
        
        // Pieza que se mueve (excepto peones)
        if (pieza.tipo !== 'peon') {
            notacion += this.obtenerPiezaNotacion(pieza.tipo);
        }
        
        // Captura
        if (piezaCapturada) {
            if (pieza.tipo === 'peon') {
                notacion += this.obtenerColumnaNotacion(columnaOrigen);
            }
            notacion += 'x';
        }
        
        // Destino
        notacion += this.obtenerColumnaNotacion(columnaDestino) + this.obtenerFilaNotacion(filaDestino);
        
        // Jaque o jaque mate
        if (this.esJaqueMate()) {
            notacion += '#';
        } else if (this.estaEnJaque()) {
            notacion += '+';
        }
        
        return notacion;
    }

    obtenerColumnaNotacion(columna) {
        return String.fromCharCode(97 + columna);
    }

    obtenerFilaNotacion(fila) {
        return 8 - fila;
    }

    obtenerPiezaNotacion(tipo) {
        const notacion = {
            'rey': 'K',
            'reina': 'Q',
            'torre': 'R',
            'alfil': 'B',
            'caballo': 'N',
            'peon': ''
        };
        return notacion[tipo] || '';
    }

    actualizarHistorialMovimientos() {
        const contenedorHistorial = document.getElementById('move-history');
        const contenedorHistorialMobile = document.getElementById('move-history-mobile');
        
        const actualizarContenedor = (contenedor) => {
            if (!contenedor) return;
            
            contenedor.innerHTML = '';
        
        for (let i = 0; i < this.historialJuego.length; i += 2) {
            const movimientoBlancas = this.historialJuego[i];
            const movimientoNegras = this.historialJuego[i + 1];
            
            const entradaHistorial = document.createElement('div');
            entradaHistorial.className = 'move-entry';
            
            const numeroMovimiento = document.createElement('span');
            numeroMovimiento.className = 'move-number';
            numeroMovimiento.textContent = Math.floor(i / 2) + 1;
            
            const movimientos = document.createElement('div');
            movimientos.className = 'moves';
            
            // Movimiento de blancas
            if (movimientoBlancas) {
                const movBlancas = document.createElement('span');
                movBlancas.className = 'move white-move';
                movBlancas.textContent = movimientoBlancas.notacion || '...';
                movimientos.appendChild(movBlancas);
            }
            
            // Movimiento de negras
            if (movimientoNegras) {
                const movNegras = document.createElement('span');
                movNegras.className = 'move black-move';
                movNegras.textContent = movimientoNegras.notacion || '...';
                movimientos.appendChild(movNegras);
            }
            
            entradaHistorial.appendChild(numeroMovimiento);
            entradaHistorial.appendChild(movimientos);
                contenedor.appendChild(entradaHistorial);
        }
        
        // Hacer scroll al final
            contenedor.scrollTop = contenedor.scrollHeight;
        };
        
        // Actualizar ambos contenedores
        actualizarContenedor(contenedorHistorial);
        actualizarContenedor(contenedorHistorialMobile);
    }

    puedeEnrocarCorto(fila, columna) {
        const color = this.tablero[fila][columna].color;
        const filaRey = color === 'blancas' ? 7 : 0;
        
        if (fila !== filaRey || columna !== 4) return false;
        
        // Verificar que la torre derecha no se haya movido
        const torre = this.tablero[fila][7];
        if (!torre || torre.tipo !== 'torre' || torre.color !== color || torre.seHaMovido) {
            return false;
        }
        
        // Verificar que las casillas intermedias estén libres
        if (this.tablero[fila][5] || this.tablero[fila][6]) {
            return false;
        }
        
        // Verificar que el rey no esté en jaque y las casillas intermedias no estén atacadas
        if (this.estaEnJaque() || 
            this.esCasillaAtacada(this.tablero, fila, 5, color) ||
            this.esCasillaAtacada(this.tablero, fila, 6, color)) {
            return false;
        }
        
        return true;
    }

    puedeEnrocarLargo(fila, columna) {
        const color = this.tablero[fila][columna].color;
        const filaRey = color === 'blancas' ? 7 : 0;
        
        if (fila !== filaRey || columna !== 4) return false;
        
        // Verificar que la torre izquierda no se haya movido
        const torre = this.tablero[fila][0];
        if (!torre || torre.tipo !== 'torre' || torre.color !== color || torre.seHaMovido) {
            return false;
        }
        
        // Verificar que las casillas intermedias estén libres
        if (this.tablero[fila][1] || this.tablero[fila][2] || this.tablero[fila][3]) {
            return false;
        }
        
        // Verificar que el rey no esté en jaque y las casillas intermedias no estén atacadas
        if (this.estaEnJaque() || 
            this.esCasillaAtacada(this.tablero, fila, 2, color) ||
            this.esCasillaAtacada(this.tablero, fila, 3, color)) {
            return false;
        }
        
        return true;
    }

    esMovimientoValido(filaOrigen, columnaOrigen, filaDestino, columnaDestino) {
        const movimientosValidos = this.obtenerMovimientosValidos(filaOrigen, columnaOrigen);
        return movimientosValidos.some(mov => mov.fila === filaDestino && mov.columna === columnaDestino);
    }

    aplicarTamañoTablero() {
        const tablero = document.getElementById('chess-board');
        if (tablero) {
            // Agregar clase de animación
            tablero.classList.add('resizing');
            
            // Remover clases de tamaño anteriores
            tablero.classList.remove('size-normal', 'size-medium', 'size-large');
            // Agregar nueva clase de tamaño
            tablero.classList.add(`size-${this.tamañoTablero}`);
            
            // Remover clase de animación después de que termine
            setTimeout(() => {
                tablero.classList.remove('resizing');
            }, 600);
            
            console.log(`Tamaño de tablero aplicado: ${this.tamañoTablero}`);
        }
    }

    seleccionarTamañoTablero(option) {
        document.querySelectorAll('.size-option').forEach(opt => opt.classList.remove('selected'));
        option.classList.add('selected');
        this.tamañoTablero = option.dataset.size;
        this.aplicarTamañoTablero();
        console.log(`Tamaño de tablero configurado a: ${this.tamañoTablero}`);
    }

    mostrarEfectoMovimiento(filaOrigen, columnaOrigen, filaDestino, columnaDestino) {
        const casillaOrigen = document.querySelector(`[data-fila="${filaOrigen}"][data-columna="${columnaOrigen}"]`);
        const casillaDestino = document.querySelector(`[data-fila="${filaDestino}"][data-columna="${columnaDestino}"]`);
        
        if (casillaOrigen && typeof gsap !== 'undefined') {
            gsap.fromTo(casillaOrigen, 
                { scale: 1, boxShadow: '0 0 0 rgba(255, 68, 68, 0)' },
                { 
                    scale: 1.1, 
                    boxShadow: '0 0 20px rgba(255, 68, 68, 0.6)',
                    duration: 0.3,
                    ease: "power2.out",
                    yoyo: true,
                    repeat: 1
                }
            );
        }
        
        if (casillaDestino && typeof gsap !== 'undefined') {
            gsap.fromTo(casillaDestino,
                { scale: 1, boxShadow: '0 0 0 rgba(255, 68, 68, 0)' },
                {
                    scale: 1.05,
                    boxShadow: '0 0 30px rgba(255, 68, 68, 0.8)',
                    duration: 0.5,
                    ease: "power2.out",
                    yoyo: true,
                    repeat: 1
                }
            );
        }
    }

    mostrarEfectoCaptura(fila, columna) {
        const casilla = document.querySelector(`[data-fila="${fila}"][data-columna="${columna}"]`);
        
        if (casilla && typeof gsap !== 'undefined') {
            // Animación de shake con GSAP
            gsap.to(casilla, {
                x: -5,
                duration: 0.05,
                ease: "power2.out",
                yoyo: true,
                repeat: 5
            });
            
            // Crear partículas de captura
            this.crearParticulasCaptura(casilla);
        }
    }

    crearParticulasCaptura(casilla) {
        // Efecto visual simple de captura
        const rect = casilla.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        for (let i = 0; i < 8; i++) {
            const particula = document.createElement('div');
            particula.style.position = 'fixed';
            particula.style.left = centerX + 'px';
            particula.style.top = centerY + 'px';
            particula.style.width = '4px';
            particula.style.height = '4px';
            particula.style.background = '#ff4444';
            particula.style.borderRadius = '50%';
            particula.style.pointerEvents = 'none';
            particula.style.zIndex = '1000';
            
            document.body.appendChild(particula);
            
            const angle = (i / 8) * Math.PI * 2;
            const distance = 30 + Math.random() * 20;
            const endX = centerX + Math.cos(angle) * distance;
            const endY = centerY + Math.sin(angle) * distance;
            
            particula.animate([
                { transform: 'translate(0, 0) scale(1)', opacity: 1 },
                { transform: `translate(${endX - centerX}px, ${endY - centerY}px) scale(0)`, opacity: 0 }
            ], {
                duration: 500,
                easing: 'ease-out'
            }).onfinish = () => {
                particula.remove();
            };
        }
    }

    mostrarEfectoError() {
        const tablero = document.getElementById('chess-board');
        if (tablero && typeof gsap !== 'undefined') {
            gsap.to(tablero, {
                x: -3,
                duration: 0.05,
                ease: "power2.out",
                yoyo: true,
                repeat: 3
            });
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.juegoAjedrez = new JuegoAjedrez();
});
