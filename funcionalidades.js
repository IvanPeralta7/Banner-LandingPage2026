/* ============================================================
   ARCHIVO: funcionalidades.js
   DESCRIPCIÓN: Comportamientos dinámicos de la landing page.
   Contiene la animación del hero, el año automático
   en el footer y el efecto de aparición al hacer scroll.
   ============================================================ */


/* ────────────────────────────────────────────────────────────
   ANIMACIÓN DE LÍNEAS CONVERGENTES — HERO
   Dibuja líneas que se mueven desde los bordes hacia el
   centro del canvas, generando un efecto de movimiento
   tecnológico en el fondo del hero.
   ──────────────────────────────────────────────────────────── */
(function () {

  /* Referencia al elemento canvas del hero (opcional si se quitó del HTML) */
  const lienzo = document.getElementById('lienzo-hero');
  if (!lienzo) {
    return;
  }
  const contexto = lienzo.getContext('2d');

  /* Color de las líneas: debe coincidir con --color-acento en estilos.css (primary v2) */
  const COLOR_ACENTO = '#FFB5A0';

  /* Cantidad de líneas que se dibujan simultáneamente */
  const CANTIDAD_LINEAS = 18;

  /* Almacena el ancho y alto actuales del canvas */
  let anchoPantalla, altoPantalla;

  /* Array que contiene la configuración de cada línea */
  let lineas;

  /* ID del frame de animación actual (para cancelarlo si hace falta) */
  let idAnimacion;


  /* ── Ajusta el tamaño del canvas al tamaño real del contenedor ── */
  function ajustarTamano() {
    anchoPantalla = lienzo.width  = lienzo.offsetWidth;
    altoPantalla  = lienzo.height = lienzo.offsetHeight;
    inicializarLineas();
  }


  /* ── Crea o reinicia el array de líneas con posiciones aleatorias ── */
  function inicializarLineas() {
    lineas = Array.from({ length: CANTIDAD_LINEAS }, function () {
      /* Ángulo de partida aleatorio (en radianes) */
      const angulo = Math.random() * Math.PI * 2;
      /* Distancia desde el centro hasta el punto de origen */
      const distancia = 0.3 + Math.random() * 0.5;

      return {
        /* Coordenada X de origen (en el borde del canvas) */
        origenX: anchoPantalla / 2 + Math.cos(angulo) * anchoPantalla * distancia,
        /* Coordenada Y de origen */
        origenY: altoPantalla  / 2 + Math.sin(angulo) * altoPantalla  * distancia,
        /* Velocidad de desplazamiento hacia el centro */
        velocidad: 0.3 + Math.random() * 0.5,
        /* Longitud visual de la estela de la línea */
        longitud: 0.1 + Math.random() * 0.5,
        /* Desfase de fase para que las líneas no estén sincronizadas */
        fase: Math.random() * Math.PI * 2
      };
    });
  }


  /* ── Dibuja un frame de la animación y solicita el siguiente ── */
  function dibujarFrame(tiempoActual) {
    /* Limpia el canvas antes de redibujar */
    contexto.clearRect(0, 0, anchoPantalla, altoPantalla);

    /* Centro del canvas (destino de todas las líneas) */
    const centroX = anchoPantalla / 2;
    const centroY = altoPantalla  / 2;

    lineas.forEach(function (linea) {
      /* Progreso de 0 a 1 basado en el tiempo y la velocidad de la línea */
      const progreso = ((tiempoActual * linea.velocidad * 0.0003 + linea.fase) % 1);

      /* Posición actual del punto inicial de la estela */
      const puntoInicioX = linea.origenX + (centroX - linea.origenX) * progreso;
      const puntoInicioY = linea.origenY + (centroY - linea.origenY) * progreso;

      /* Posición actual del punto final de la estela (ligeramente adelantado) */
      const progresoFinal = Math.min(progreso + linea.longitud * 0.3, 1);
      const puntoFinX = linea.origenX + (centroX - linea.origenX) * progresoFinal;
      const puntoFinY = linea.origenY + (centroY - linea.origenY) * progresoFinal;

      /* Transparencia: máxima en el medio del recorrido, nula en los extremos */
      const transparencia = Math.sin(progreso * Math.PI) * 0.6;

      /* Dibuja el segmento de línea */
      contexto.beginPath();
      contexto.moveTo(puntoInicioX, puntoInicioY);
      contexto.lineTo(puntoFinX, puntoFinY);
      contexto.strokeStyle = COLOR_ACENTO;
      contexto.globalAlpha = transparencia;
      contexto.lineWidth   = 0.8;
      contexto.stroke();
    });

    /* Restablece opacidad antes de dibujar el punto central */
    contexto.globalAlpha = 1;

    /* Punto circular en el centro que representa el destino de las líneas */
    contexto.beginPath();
    contexto.arc(centroX, centroY, 2.5, 0, Math.PI * 2);
    contexto.fillStyle   = COLOR_ACENTO;
    contexto.globalAlpha = 0.7;
    contexto.fill();
    contexto.globalAlpha = 1;

    /* Solicita el siguiente frame de animación */
    idAnimacion = requestAnimationFrame(dibujarFrame);
  }


  /* ── Inicialización: ajusta tamaño y arranca la animación ── */
  window.addEventListener('resize', ajustarTamano);
  ajustarTamano();
  idAnimacion = requestAnimationFrame(dibujarFrame);

})();


/* ────────────────────────────────────────────────────────────
   AÑO AUTOMÁTICO EN EL FOOTER
   Inserta el año actual en el elemento con id "anio-actual"
   para que el copyright siempre esté actualizado.
   ──────────────────────────────────────────────────────────── */
(function () {

  const elementoAnio = document.getElementById('anio-actual');

  if (elementoAnio) {
    elementoAnio.textContent = new Date().getFullYear();
  }

})();


/* ────────────────────────────────────────────────────────────
   EFECTO DE APARICIÓN AL SCROLL
   Observa los elementos con clase "aparecer". Cuando uno
   entra al viewport, se le agrega la clase "visible" que
   dispara su transición CSS de entrada.
   ──────────────────────────────────────────────────────────── */
(function () {

  const elementosAnimados = document.querySelectorAll('.aparecer');
  if (!elementosAnimados.length) {
    return;
  }

  function marcarVisible(elemento) {
    elemento.classList.add('visible');
  }

  function revelarEnViewport() {
    const altoVentana = window.innerHeight || document.documentElement.clientHeight;

    elementosAnimados.forEach(function (elemento) {
      if (elemento.classList.contains('visible')) {
        return;
      }

      const rect = elemento.getBoundingClientRect();
      const visible = rect.top < altoVentana * 0.92 && rect.bottom > altoVentana * 0.08;

      if (visible) {
        marcarVisible(elemento);
      }
    });
  }

  /* Sin observer: todo visible (CSS ya lo permite) */
  if (typeof IntersectionObserver === 'undefined') {
    elementosAnimados.forEach(marcarVisible);
    return;
  }

  document.documentElement.classList.add('js-reveal');
  revelarEnViewport();

  const observador = new IntersectionObserver(
    function (entradas, obs) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
          marcarVisible(entrada.target);
          obs.unobserve(entrada.target);
        }
      });
    },
    { threshold: 0.05, rootMargin: '0px 0px -8% 0px' }
  );

  elementosAnimados.forEach(function (elemento) {
    if (!elemento.classList.contains('visible')) {
      observador.observe(elemento);
    }
  });

  window.addEventListener('load', revelarEnViewport);
  window.addEventListener('scroll', revelarEnViewport, { passive: true });

})();


/* ────────────────────────────────────────────────────────────
   MODALES (PASO 03 y PASO 04)
   Cada botón con data-abrir-modal abre el diálogo indicado.
   Se cierra con X, clic fuera del panel o tecla Escape.
   ──────────────────────────────────────────────────────────── */
(function () {

  const botonesAbrir = document.querySelectorAll('[data-abrir-modal]');

  if (!botonesAbrir.length) {
    return;
  }

  let modalActivo = null;
  let elementoConFocoPrevio = null;
  let cerrando = false;
  let scrollAlAbrir = 0;

  function bloquearScrollPagina() {
    scrollAlAbrir = window.scrollY || document.documentElement.scrollTop || 0;
    document.body.classList.add('modal-gestion-abierto');
    document.body.style.position = 'fixed';
    document.body.style.top = '-' + scrollAlAbrir + 'px';
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
  }

  function desbloquearScrollPagina() {
    document.body.classList.remove('modal-gestion-abierto');
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.left = '';
    document.body.style.right = '';
    document.body.style.width = '';
    window.scrollTo(0, scrollAlAbrir);
  }

  function abrirModal(modal) {
    if (!modal || (modalActivo === modal && !modal.hidden)) {
      return;
    }

    cerrando = false;
    modalActivo = modal;
    elementoConFocoPrevio = document.activeElement;
    bloquearScrollPagina();
    modal.hidden = false;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        modal.classList.add('modal-gestion--visible');
      });
    });

    const botonCerrar = modal.querySelector('.modal-gestion__cerrar');
    if (botonCerrar) {
      botonCerrar.focus({ preventScroll: true });
    }
  }

  function cerrarModal() {
    if (!modalActivo || modalActivo.hidden || cerrando) {
      return;
    }

    const modal = modalActivo;
    cerrando = true;
    modal.classList.remove('modal-gestion--visible');

    window.setTimeout(function () {
      modal.hidden = true;
      if (modalActivo === modal) {
        modalActivo = null;
      }
      desbloquearScrollPagina();
      cerrando = false;
      if (elementoConFocoPrevio && typeof elementoConFocoPrevio.focus === 'function') {
        elementoConFocoPrevio.focus({ preventScroll: true });
      }
    }, 260);
  }

  botonesAbrir.forEach(function (boton) {
    const modal = document.getElementById(boton.getAttribute('data-abrir-modal'));
    if (!modal) {
      return;
    }

    boton.addEventListener('click', function (evento) {
      evento.preventDefault();
      abrirModal(modal);
    });

    modal.querySelectorAll('[data-cerrar-modal]').forEach(function (elemento) {
      elemento.addEventListener('click', cerrarModal);
    });
  });

  document.addEventListener('keydown', function (evento) {
    if (evento.key === 'Escape' && modalActivo && !modalActivo.hidden) {
      cerrarModal();
    }
  });

})();


/* ────────────────────────────────────────────────────────────
   CARRUSEL EN MODALES
   ──────────────────────────────────────────────────────────── */
(function () {

  const carruseles = document.querySelectorAll('[data-carrusel]');

  if (!carruseles.length) {
    return;
  }

  carruseles.forEach(function (raiz) {
    const slides = raiz.querySelectorAll('[data-carrusel-slide]');
    const btnPrev = raiz.querySelector('[data-carrusel-prev]');
    const btnNext = raiz.querySelector('[data-carrusel-next]');
    const contenedorIndicadores = raiz.querySelector('[data-carrusel-indicadores]');
    const contador = raiz.querySelector('[data-carrusel-contador]');
    let indice = 0;

    if (!slides.length) {
      return;
    }

    const puntos = [];

    slides.forEach(function (_slide, i) {
      const punto = document.createElement('button');
      punto.type = 'button';
      punto.className = 'modal-gestion__carrusel-punto';
      punto.setAttribute('role', 'tab');
      punto.setAttribute('aria-label', 'Imagen ' + (i + 1));
      punto.addEventListener('click', function () {
        irA(i);
      });
      if (contenedorIndicadores) {
        contenedorIndicadores.appendChild(punto);
      }
      puntos.push(punto);
    });

    function irA(nuevoIndice) {
      indice = (nuevoIndice + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        const activo = i === indice;
        slide.hidden = !activo;
        slide.setAttribute('aria-hidden', activo ? 'false' : 'true');
      });
      puntos.forEach(function (punto, i) {
        punto.setAttribute('aria-selected', i === indice ? 'true' : 'false');
      });
      if (contador) {
        contador.textContent = (indice + 1) + ' / ' + slides.length;
      }
    }

    if (btnPrev) {
      btnPrev.addEventListener('click', function () {
        irA(indice - 1);
      });
    }

    if (btnNext) {
      btnNext.addEventListener('click', function () {
        irA(indice + 1);
      });
    }

    const viewport = raiz.querySelector('.modal-gestion__carrusel-viewport');
    let toqueInicioX = null;

    if (viewport) {
      viewport.addEventListener('touchstart', function (evento) {
        if (evento.touches.length === 1) {
          toqueInicioX = evento.touches[0].clientX;
        }
      }, { passive: true });

      viewport.addEventListener('touchend', function (evento) {
        if (toqueInicioX === null || !evento.changedTouches.length) {
          return;
        }
        const delta = evento.changedTouches[0].clientX - toqueInicioX;
        toqueInicioX = null;
        if (Math.abs(delta) < 40) {
          return;
        }
        if (delta < 0) {
          irA(indice + 1);
        } else {
          irA(indice - 1);
        }
      }, { passive: true });
    }

    const modal = raiz.closest('.modal-gestion');
    if (modal) {
      const botonAbrir = document.querySelector('[data-abrir-modal="' + modal.id + '"]');
      if (botonAbrir) {
        botonAbrir.addEventListener('click', function () {
          irA(0);
        });
      }
    }

    irA(0);
  });

})();


/* ────────────────────────────────────────────────────────────
   ELECCIÓN DE EQUIPO
   El usuario elige Digital Desk Display o Equipo Banner Director.
   Luego se muestran solo los instructivos de ese modelo.
   ──────────────────────────────────────────────────────────── */
(function () {

  const CLAVE_EQUIPO = 'equipoSeleccionado';
  const NOMBRES_EQUIPO = {
    desk: 'Digital Desk Display',
    ebd: 'Equipo Banner Director'
  };

  const seccionEleccion = document.getElementById('eleccion-equipo');
  const seccionPasos = document.getElementById('bienvenida');
  const nombreEquipo = document.getElementById('nombre-equipo-actual');
  const botonHero = document.getElementById('boton-hero-comenzar');
  const botonCambiar = document.getElementById('cambiar-equipo');
  const botonesElegir = document.querySelectorAll('[data-elegir-equipo]');

  if (!seccionEleccion || !seccionPasos) {
    return;
  }

  function leerEquipoGuardado() {
    try {
      return sessionStorage.getItem(CLAVE_EQUIPO);
    } catch (error) {
      return null;
    }
  }

  function guardarEquipo(equipo) {
    try {
      if (equipo) {
        sessionStorage.setItem(CLAVE_EQUIPO, equipo);
      } else {
        sessionStorage.removeItem(CLAVE_EQUIPO);
      }
    } catch (error) {}
  }

  function actualizarEnlaceHero(equipo) {
    if (!botonHero) {
      return;
    }
    botonHero.setAttribute('href', equipo ? '#bienvenida' : '#eleccion-equipo');
  }

  function aplicarEquipo(equipo, opciones) {
    const valido = equipo === 'desk' || equipo === 'ebd';
    const equipoActivo = valido ? equipo : null;

    if (equipoActivo) {
      document.body.dataset.equipo = equipoActivo;
      if (nombreEquipo) {
        nombreEquipo.textContent = NOMBRES_EQUIPO[equipoActivo];
      }
    } else {
      delete document.body.dataset.equipo;
      if (nombreEquipo) {
        nombreEquipo.textContent = '';
      }
    }

    guardarEquipo(equipoActivo);
    actualizarEnlaceHero(equipoActivo);

    if (opciones && opciones.desplazar) {
      const destino = equipoActivo ? seccionPasos : seccionEleccion;
      if (destino) {
        if (destino.id) {
          history.replaceState(null, '', '#' + destino.id);
        }
        destino.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  botonesElegir.forEach(function (boton) {
    boton.addEventListener('click', function () {
      aplicarEquipo(boton.getAttribute('data-elegir-equipo'), { desplazar: true });
    });
  });

  if (botonCambiar) {
    botonCambiar.addEventListener('click', function () {
      aplicarEquipo(null, { desplazar: true });
    });
  }

  aplicarEquipo(leerEquipoGuardado());

  if (window.location.hash === '#bienvenida' && !document.body.dataset.equipo && seccionEleccion) {
    seccionEleccion.scrollIntoView({ behavior: 'auto', block: 'start' });
  }

})();


/* ────────────────────────────────────────────────────────────
   OPCIONES DENTRO DE UN MODAL (pestañas)
   Usado en "Mostrá tu primer contenido" para elegir entre
   "Ya tengo mi contenido creado" y "Crear contenido con plantillas".
   Cada botón data-opcion-boton="<id>" muestra el panel con ese id.
   ──────────────────────────────────────────────────────────── */
(function () {

  document.querySelectorAll('[data-opciones]').forEach(function (grupo) {
    const botones = Array.prototype.slice.call(grupo.querySelectorAll('[data-opcion-boton]'));

    if (!botones.length) {
      return;
    }

    function elegir(botonElegido, darFoco) {
      botones.forEach(function (boton) {
        const activo = boton === botonElegido;
        const panel = document.getElementById(boton.getAttribute('data-opcion-boton'));
        boton.setAttribute('aria-selected', activo ? 'true' : 'false');
        boton.tabIndex = activo ? 0 : -1;
        if (panel) {
          panel.hidden = !activo;
        }
      });
      if (darFoco) {
        botonElegido.focus();
      }
    }

    botones.forEach(function (boton, i) {
      boton.addEventListener('click', function () {
        elegir(boton, false);
      });

      boton.addEventListener('keydown', function (evento) {
        let destino = null;
        if (evento.key === 'ArrowRight' || evento.key === 'ArrowDown') {
          destino = botones[(i + 1) % botones.length];
        } else if (evento.key === 'ArrowLeft' || evento.key === 'ArrowUp') {
          destino = botones[(i - 1 + botones.length) % botones.length];
        }
        if (destino) {
          evento.preventDefault();
          elegir(destino, true);
        }
      });
    });
  });

})();
