// Juego de Ajedrez
const AjedrezGame = (() => {
  let tableroDiv;
  let tablero = [];
  let piezaSeleccionada = null;
  let turnoBlanco = true;

  // Símbolos Unicode para piezas de ajedrez
  const piezas = {
    // Piezas blancas
    'R': '♜', 'N': '♞', 'B': '♝', 'Q': '♛', 'K': '♚', 'P': '♟',
    // Piezas negras
    'r': '♖', 'n': '♘', 'b': '♗', 'q': '♕', 'k': '♔', 'p': '♙'
  };

  function init(container) {
    // Crear tablero inicial
    tablero = [
      ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
      ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
      ['', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', ''],
      ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
      ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R']
    ];

    turnoBlanco = true;
    piezaSeleccionada = null;

    renderTablero(container);
  }

  function renderTablero(container) {
    container.innerHTML = '';
    
    // Crear div para info
    const info = document.createElement('div');
    info.id = 'info-turno';
    info.style.cssText = 'padding: 15px; text-align: center; font-size: 1.2rem; font-weight: bold; background: #f8f9fa; border-radius: 8px 8px 0 0;';
    info.textContent = `Turno: ${turnoBlanco ? 'Blancas ♙' : 'Negras ♟'}`;
    container.appendChild(info);

    // Crear tablero
    tableroDiv = document.createElement('div');
    tableroDiv.className = 'tablero-ajedrez';
    
    for (let fila = 0; fila < 8; fila++) {
      for (let col = 0; col < 8; col++) {
        const casilla = document.createElement('div');
        casilla.className = 'casilla ' + ((fila + col) % 2 === 0 ? 'blanca' : 'negra');
        casilla.dataset.fila = fila;
        casilla.dataset.col = col;
        
        const pieza = tablero[fila][col];
        if (pieza) {
          casilla.textContent = piezas[pieza];
        }
        
        casilla.addEventListener('click', () => handleClick(fila, col));
        tableroDiv.appendChild(casilla);
      }
    }
    
    container.appendChild(tableroDiv);

    // Botón de reinicio
    const btnReset = document.createElement('button');
    btnReset.textContent = '🔄 Reiniciar Partida';
    btnReset.style.cssText = 'margin-top: 15px; padding: 10px 20px; border-radius: 0 0 8px 8px;';
    btnReset.onclick = () => init(container);
    container.appendChild(btnReset);
  }

  function handleClick(fila, col) {
    const casillas = tableroDiv.querySelectorAll('.casilla');
    
    // Si hay una pieza seleccionada
    if (piezaSeleccionada) {
      const [filaOrigen, colOrigen] = piezaSeleccionada;
      
      // Intentar mover
      if (esMovimientoValido(filaOrigen, colOrigen, fila, col)) {
        // Realizar movimiento
        tablero[fila][col] = tablero[filaOrigen][colOrigen];
        tablero[filaOrigen][colOrigen] = '';
        turnoBlanco = !turnoBlanco;
        piezaSeleccionada = null;
        
        // Actualizar info de turno
        const info = document.getElementById('info-turno');
        info.textContent = `Turno: ${turnoBlanco ? 'Blancas ♙' : 'Negras ♟'}`;
      } else {
        piezaSeleccionada = null;
      }
      
      // Limpiar selección
      casillas.forEach(c => {
        c.classList.remove('seleccionada', 'movimiento-valido');
      });
      
      // Re-renderizar
      renderTablero(document.getElementById('area-juego'));
      return;
    }
    
    // Seleccionar pieza
    const pieza = tablero[fila][col];
    if (pieza) {
      const esBlanca = pieza === pieza.toUpperCase();
      
      // Verificar turno
      if ((turnoBlanco && esBlanca) || (!turnoBlanco && !esBlanca)) {
        piezaSeleccionada = [fila, col];
        
        // Resaltar casilla seleccionada
        const index = fila * 8 + col;
        casillas[index].classList.add('seleccionada');
        
        // Mostrar movimientos válidos (simplificado)
        mostrarMovimientosValidos(fila, col, casillas);
      }
    }
  }

  function mostrarMovimientosValidos(fila, col, casillas) {
    const pieza = tablero[fila][col].toLowerCase();
    
    for (let f = 0; f < 8; f++) {
      for (let c = 0; c < 8; c++) {
        if (esMovimientoValido(fila, col, f, c)) {
          const index = f * 8 + c;
          casillas[index].classList.add('movimiento-valido');
        }
      }
    }
  }

  function esMovimientoValido(filaOrigen, colOrigen, filaDest, colDest) {
    // No mover a la misma posición
    if (filaOrigen === filaDest && colOrigen === colDest) return false;
    
    const pieza = tablero[filaOrigen][colOrigen].toLowerCase();
    const destino = tablero[filaDest][colDest];
    
    // No capturar piezas propias
    if (destino) {
      const esOrigenBlanca = tablero[filaOrigen][colOrigen] === tablero[filaOrigen][colOrigen].toUpperCase();
      const esDestinoBlanca = destino === destino.toUpperCase();
      if (esOrigenBlanca === esDestinoBlanca) return false;
    }
    
    const df = Math.abs(filaDest - filaOrigen);
    const dc = Math.abs(colDest - colOrigen);
    
    switch (pieza) {
      case 'p': // Peón
        const direccion = tablero[filaOrigen][colOrigen] === 'P' ? -1 : 1;
        // Movimiento simple
        if (colOrigen === colDest && filaDest === filaOrigen + direccion && !destino) return true;
        // Movimiento inicial doble
        if (colOrigen === colDest && 
            ((filaOrigen === 6 && direccion === -1) || (filaOrigen === 1 && direccion === 1)) &&
            filaDest === filaOrigen + 2 * direccion && 
            !destino && !tablero[filaOrigen + direccion][colOrigen]) return true;
        // Captura diagonal
        if (dc === 1 && filaDest === filaOrigen + direccion && destino) return true;
        return false;
        
      case 'r': // Torre
        return (filaOrigen === filaDest || colOrigen === colDest) && caminoLibre(filaOrigen, colOrigen, filaDest, colDest);
        
      case 'n': // Caballo
        return (df === 2 && dc === 1) || (df === 1 && dc === 2);
        
      case 'b': // Alfil
        return df === dc && caminoLibre(filaOrigen, colOrigen, filaDest, colDest);
        
      case 'q': // Reina
        return ((filaOrigen === filaDest || colOrigen === colDest) || df === dc) && 
               caminoLibre(filaOrigen, colOrigen, filaDest, colDest);
        
      case 'k': // Rey
        return df <= 1 && dc <= 1;
        
      default:
        return false;
    }
  }

  function caminoLibre(filaOrigen, colOrigen, filaDest, colDest) {
    const df = Math.sign(filaDest - filaOrigen);
    const dc = Math.sign(colDest - colOrigen);
    
    let f = filaOrigen + df;
    let c = colOrigen + dc;
    
    while (f !== filaDest || c !== colDest) {
      if (tablero[f][c] !== '') return false;
      f += df;
      c += dc;
    }
    
    return true;
  }

  function destroy() {
    // Limpiar si es necesario
    piezaSeleccionada = null;
  }

  return { init, destroy };
})();