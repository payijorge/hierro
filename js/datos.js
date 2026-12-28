// Catálogo: ejercicios (con técnica), músculos, rutinas y programas.

// paso: lo que sube o baja cada toque. ayuda: cómo se cuenta el peso.
export const TIPOS = {
  barra: { nombre: 'Barra', paso: 2.5, inicio: 20, ayuda: 'kg en total, con la barra' },
  mancuerna: { nombre: 'Mancuernas', paso: 2, inicio: 6, ayuda: 'kg de cada mancuerna' },
  maquina: { nombre: 'Máquina', paso: 5, inicio: 20, ayuda: 'kg que marca la máquina' },
  polea: { nombre: 'Polea', paso: 2.5, inicio: 10, ayuda: 'kg que marca la polea' },
  discos: { nombre: 'Barra con discos', paso: 2.5, inicio: 20, ayuda: 'kg de los discos que pones, sin contar la barra' },
  corporal: { nombre: 'Peso corporal', paso: 2.5, inicio: 0, ayuda: 'kg añadidos (0 sin lastre)' },
};

// horas: lo que tarda en enfriarse. Es una estimación general, no una medida.
export const MUSCULOS = {
  pecho: { nombre: 'Pecho', horas: 72 },
  dorsal: { nombre: 'Dorsal', horas: 72 },
  trapecio: { nombre: 'Trapecio', horas: 60 },
  lumbar: { nombre: 'Lumbar', horas: 72 },
  'delt-frontal': { nombre: 'Hombro delantero', horas: 60 },
  'delt-lateral': { nombre: 'Hombro lateral', horas: 48 },
  'delt-posterior': { nombre: 'Hombro posterior', horas: 48 },
  biceps: { nombre: 'Bíceps', horas: 48 },
  triceps: { nombre: 'Tríceps', horas: 48 },
  antebrazo: { nombre: 'Antebrazo', horas: 36 },
  abdomen: { nombre: 'Abdomen', horas: 36 },
  oblicuos: { nombre: 'Oblicuos', horas: 36 },
  cuadriceps: { nombre: 'Cuádriceps', horas: 72 },
  femoral: { nombre: 'Femoral', horas: 72 },
  gluteo: { nombre: 'Glúteo', horas: 72 },
  aductor: { nombre: 'Aductor', horas: 60 },
  gemelo: { nombre: 'Gemelo', horas: 48 },
};

// Grupos para filtrar y para el objetivo de series por semana.
// Cada músculo tiene su color en toda la app. color: el fondo; fuerte: el músculo pintado encima.
export const GRUPOS = {
  pecho: { nombre: 'Pecho', musculos: ['pecho'], meta: 12, color: '#ff6a55', fuerte: '#b3122b' },
  espalda: { nombre: 'Espalda', musculos: ['dorsal', 'trapecio', 'lumbar'], meta: 12, color: '#4aa8ff', fuerte: '#0a3fb5' },
  hombro: { nombre: 'Hombro', musculos: ['delt-lateral', 'delt-frontal', 'delt-posterior'], meta: 12, color: '#ffd23f', fuerte: '#d9480f' },
  biceps: { nombre: 'Bíceps', musculos: ['biceps', 'antebrazo'], meta: 8, color: '#2fbf71', fuerte: '#075e36' },
  triceps: { nombre: 'Tríceps', musculos: ['triceps'], meta: 8, color: '#c3a0ff', fuerte: '#5a1fc0' },
  pierna: { nombre: 'Pierna', musculos: ['cuadriceps', 'femoral', 'gluteo', 'gemelo', 'aductor'], meta: 12, color: '#4fe3e8', fuerte: '#00627a' },
  abdomen: { nombre: 'Abdomen', musculos: ['abdomen', 'oblicuos'], meta: 6, color: '#ff6fb5', fuerte: '#a30f5f' },
};

// id | nombre | tipo | descanso (s) | principales | secundarios | técnica (3 pasos) | error típico
const TABLA = {
  pecho: `
press-banca|Press de banca|barra|120|pecho|triceps,delt-frontal|Túmbate con los ojos bajo la barra y los pies firmes en el suelo.;Junta las escápulas y baja la barra hasta la mitad del pecho.;Empuja hacia arriba y un poco hacia la cara, sin soltar las escápulas.|Rebotar la barra en el pecho o abrir los codos del todo.
press-banca-mancuernas|Press de banca con mancuernas|mancuerna|120|pecho|triceps,delt-frontal|Sube las mancuernas ayudándote con las rodillas y túmbate.;Bájalas a los lados del pecho con los codos a unos 45 grados.;Empuja hasta casi estirar los brazos, sin chocarlas.|Bajar solo hasta la mitad porque pesan demasiado.
press-inclinado-barra|Press inclinado con barra|barra|120|pecho|delt-frontal,triceps|Pon el banco a unos 30 grados.;Baja la barra a la parte alta del pecho, cerca de la clavícula.;Empuja en línea recta hacia arriba.|Poner el banco muy alto: pasa a trabajar el hombro.
press-inclinado-mancuernas|Press inclinado con mancuernas|mancuerna|90|pecho|delt-frontal,triceps|Banco a unos 30 grados y espalda bien apoyada.;Baja las mancuernas a los lados de la parte alta del pecho.;Sube juntándolas un poco arriba, apretando el pecho.|Arquear la espalda hasta despegarla del banco.
press-cerrado|Press de banca cerrado|barra|90|triceps|pecho,delt-frontal|Agarra la barra a la anchura de los hombros.;Baja con los codos pegados al cuerpo.;Empuja pensando en estirar los codos.|Juntar tanto las manos que duelan las muñecas.
press-pecho-maquina|Press de pecho en máquina|maquina|90|pecho|triceps,delt-frontal|Ajusta el asiento para que los agarres queden a media altura del pecho.;Empuja sin despegar la espalda del respaldo.;Vuelve despacio hasta notar que el pecho se estira.|Encoger los hombros hacia las orejas al empujar.
cruce-poleas|Cruce de poleas|polea|60|pecho|delt-frontal|Poleas altas, un paso al frente y codos un poco doblados.;Junta las manos delante de la cadera como si abrazaras un árbol.;Aprieta un segundo y abre despacio.|Doblar y estirar los codos: así trabaja el tríceps.
contractora|Contractora de pecho|maquina|60|pecho|delt-frontal|Espalda apoyada y agarres a la altura del pecho.;Junta los brazos delante apretando el pecho.;Abre despacio hasta notar el estiramiento.|Abrir demasiado atrás y forzar el hombro.
aperturas-mancuernas|Aperturas con mancuernas|mancuerna|60|pecho|delt-frontal|Túmbate con las mancuernas arriba y los codos algo doblados.;Abre los brazos en arco hasta la altura del pecho.;Cierra siguiendo el mismo arco.|Coger mucho peso y convertirlo en un press.
fondos|Fondos en paralelas|corporal|120|pecho|triceps,delt-frontal|Sujétate con los brazos estirados e inclina el cuerpo adelante.;Baja hasta que los codos queden a unos 90 grados.;Empuja hasta arriba sin balancearte.|Bajar de más y que el hombro se vaya hacia delante.
flexiones|Flexiones|corporal|60|pecho|triceps,delt-frontal,abdomen|Manos algo más abiertas que los hombros y cuerpo recto.;Baja hasta casi tocar el suelo con el pecho.;Empuja sin que se hunda la cadera.|Dejar caer la cadera o mirar al frente forzando el cuello.`,
  espalda: `
jalon-pecho|Jalón al pecho|polea|90|dorsal|biceps,delt-posterior|Muslos sujetos y agarre algo más ancho que los hombros.;Saca pecho y lleva la barra a la clavícula, codos hacia abajo.;Sube despacio hasta estirar los brazos.|Echarse muy atrás y tirar con todo el cuerpo.
jalon-cerrado|Jalón con agarre cerrado|polea|90|dorsal|biceps|Usa el agarre en V con las palmas enfrentadas.;Tira hacia la parte alta del pecho con los codos pegados.;Vuelve arriba dejando que el dorsal se estire.|Tirar solo con los brazos sin bajar los hombros antes.
dominadas|Dominadas|corporal|120|dorsal|biceps,trapecio|Cuélgate con las manos algo más abiertas que los hombros.;Baja los hombros y sube hasta pasar la barbilla de la barra.;Baja controlando hasta estirar los brazos.|Balancearse o hacer medias repeticiones.
remo-barra|Remo con barra|barra|120|dorsal|trapecio,biceps,lumbar,delt-posterior|Inclina el tronco con la espalda recta y las rodillas algo dobladas.;Lleva la barra al ombligo con los codos hacia atrás.;Baja controlando sin mover el tronco.|Redondear la espalda o dar tirones con la cadera.
remo-t-apoyo|Remo en T con apoyo en el pecho|discos|90|dorsal|trapecio,biceps,delt-posterior|Pecho apoyado en el cojín, pies en la plataforma y brazos estirados.;Tira con los codos hacia atrás, juntando las escápulas.;Baja despacio hasta estirar los brazos.|Despegar el pecho del cojín para ayudarse.
remo-t|Remo en T|discos|120|dorsal|trapecio,biceps,lumbar,delt-posterior|Barra entre las piernas, tronco inclinado y espalda recta.;Lleva el agarre al pecho juntando las escápulas.;Baja despacio hasta estirar los brazos.|Redondear la espalda o levantar el tronco para ayudarse.
remo-mancuerna|Remo con mancuerna|mancuerna|90|dorsal|trapecio,biceps,delt-posterior|Apoya una mano en el banco y deja la espalda recta.;Lleva la mancuerna hacia la cadera, no hacia el hombro.;Baja hasta estirar del todo el brazo.|Girar el tronco para subir más peso.
remo-polea|Remo sentado en polea|polea|90|dorsal|trapecio,biceps,delt-posterior|Siéntate con las rodillas algo dobladas y la espalda recta.;Tira hacia el ombligo juntando las escápulas.;Vuelve despacio dejando que se estire la espalda.|Mecerse adelante y atrás para mover el peso.
remo-maquina|Remo en máquina|maquina|90|dorsal|trapecio,biceps,delt-posterior|Pecho apoyado en el cojín y brazos estirados.;Tira con los codos hacia atrás, juntando las escápulas.;Vuelve despacio hasta estirar.|Despegar el pecho del cojín para ayudarse.
pullover-maquina|Pullover en máquina|maquina|90|dorsal|pecho,triceps|Espalda pegada al respaldo y brazos arriba, casi estirados.;Baja la barra en arco hasta los muslos, empujando con los codos.;Sube despacio hasta notar que se estira la espalda.|Doblar los brazos y tirar con ellos.
pullover-polea|Pullover en polea|polea|60|dorsal|triceps|Polea alta, un paso atrás y brazos casi estirados.;Baja la barra hasta los muslos en arco.;Sube despacio hasta notar el dorsal estirado.|Doblar los codos y convertirlo en un tríceps.
peso-muerto|Peso muerto|barra|180|lumbar,gluteo|femoral,trapecio,dorsal,antebrazo|Barra pegada a las espinillas, espalda recta y pecho alto.;Empuja el suelo con los pies y sube la barra rozando las piernas.;Acaba de pie, sin echarte atrás, y baja por el mismo camino.|Redondear la espalda al despegar la barra.
hiperextensiones|Hiperextensiones|corporal|60|lumbar|gluteo,femoral|Ajusta el cojín justo por debajo de la cadera.;Baja el tronco con la espalda recta.;Sube apretando el glúteo hasta quedar en línea.|Pasarse de arriba y arquear la espalda.`,
  hombro: `
press-militar|Press militar con barra|barra|120|delt-frontal|triceps,delt-lateral|De pie, barra en la parte alta del pecho y abdomen apretado.;Empuja hacia arriba apartando un poco la cabeza.;Baja controlando hasta la clavícula.|Arquear la espalda para subir más peso.
press-hombro-mancuernas|Press de hombro con mancuernas|mancuerna|90|delt-frontal|delt-lateral,triceps|Sentado, mancuernas a la altura de las orejas.;Empuja hacia arriba hasta casi estirar los brazos.;Baja hasta que los codos queden a la altura del hombro.|Bajar muy poco para poder con más peso.
press-hombro-maquina|Press de hombro en máquina|maquina|90|delt-frontal|delt-lateral,triceps|Ajusta el asiento para que los agarres queden a la altura del hombro.;Empuja sin despegar la espalda.;Baja despacio y sin apoyar el peso.|Encoger los hombros al empujar.
elevaciones-laterales|Elevaciones laterales|mancuerna|60|delt-lateral|trapecio|De pie, codos un poco doblados.;Sube los brazos hacia los lados hasta la altura del hombro.;Baja en dos segundos, sin dejarlos caer.|Coger impulso con la espalda. Mejor menos peso.
elevaciones-laterales-polea|Elevaciones laterales en polea|polea|60|delt-lateral|trapecio|Polea abajo, al lado contrario del brazo que trabaja.;Sube el brazo hacia el lado hasta la altura del hombro.;Baja frenando el peso.|Girar el cuerpo para ayudarse.
elevaciones-frontales|Elevaciones frontales|mancuerna|60|delt-frontal|pecho|De pie, mancuernas delante de los muslos.;Sube los brazos al frente hasta la altura de los ojos.;Baja despacio.|Balancear el cuerpo hacia atrás.
pajaros|Pájaros con mancuernas|mancuerna|60|delt-posterior|trapecio|Inclina el tronco con la espalda recta.;Abre los brazos hacia los lados con los codos algo doblados.;Aprieta un segundo y baja despacio.|Tirar con la espalda en vez de abrir los brazos.
contractora-inversa|Contractora inversa|maquina|60|delt-posterior|trapecio|Siéntate mirando al respaldo, agarres a la altura del hombro.;Abre los brazos hacia atrás sin doblar los codos.;Vuelve despacio sin que choquen las placas.|Encoger los hombros hacia las orejas.
face-pull|Tirón a la cara en polea|polea|60|delt-posterior|trapecio,biceps|Cuerda a la altura de la cara y un paso atrás.;Tira hacia la cara separando las manos, codos altos.;Aguanta un segundo y vuelve.|Tirar hacia el pecho con los codos bajos.
encogimientos|Encogimientos con mancuernas|mancuerna|60|trapecio|antebrazo|De pie, brazos estirados a los lados.;Sube los hombros recto hacia las orejas.;Aguanta un segundo y baja despacio.|Girar los hombros en círculo.`,
  biceps: `
curl-barra|Curl con barra|barra|75|biceps|antebrazo|De pie, codos pegados al cuerpo.;Sube la barra sin mover los codos.;Baja despacio hasta estirar el brazo.|Echar la espalda atrás para subirla.
curl-mancuernas|Curl con mancuernas|mancuerna|60|biceps|antebrazo|De pie, palmas hacia delante.;Sube las mancuernas sin mover los codos.;Aprieta arriba y baja despacio.|Adelantar los codos al subir.
curl-sentado|Curl de bíceps sentado|mancuerna|60|biceps|antebrazo|Espalda apoyada, brazos colgando y palmas hacia delante.;Sube las mancuernas sin mover los codos.;Aprieta arriba y baja despacio hasta estirar.|Despegar la espalda del respaldo para ayudarse.
curl-inclinado|Curl en banco inclinado|mancuerna|60|biceps|antebrazo|Banco a unos 45 grados y brazos colgando atrás.;Sube sin adelantar los codos.;Baja hasta estirar del todo.|Despegar los hombros del banco.
curl-martillo|Curl martillo|mancuerna|60|biceps,antebrazo||Palmas enfrentadas, como si sujetaras un martillo.;Sube sin mover los codos.;Baja controlando.|Balancear el cuerpo.
curl-predicador|Curl predicador en máquina|maquina|60|biceps|antebrazo|Axilas bien apoyadas en el borde del cojín.;Sube hasta apretar el bíceps.;Baja despacio casi hasta estirar.|Estirar de golpe abajo.
curl-polea|Curl en polea|polea|60|biceps|antebrazo|Polea abajo y codos pegados al cuerpo.;Sube la barra hasta el pecho.;Baja frenando el peso.|Alejarse y tirar con la espalda.
curl-martillo-polea|Curl martillo en polea|polea|60|biceps,antebrazo||Polea abajo con la cuerda, palmas enfrentadas.;Sube sin mover los codos ni girar las muñecas.;Baja despacio hasta estirar los brazos.|Echar el cuerpo atrás para subir la cuerda.`,
  triceps: `
triceps-polea|Extensión de tríceps en polea|polea|60|triceps||Codos pegados al cuerpo y tronco un poco inclinado.;Baja hasta estirar del todo los brazos.;Sube hasta que el antebrazo pase de la horizontal.|Separar los codos o empujar con los hombros.
triceps-cabeza|Extensión por encima de la cabeza|polea|60|triceps||De espaldas a la polea, manos detrás de la cabeza.;Estira los brazos hacia delante y arriba.;Vuelve despacio hasta notar el estiramiento.|Abrir mucho los codos.
press-frances|Press francés|barra|75|triceps||Tumbado, brazos estirados sobre los ojos.;Dobla solo los codos y baja la barra detrás de la frente.;Estira sin mover la parte alta del brazo.|Convertirlo en un press moviendo los hombros.
fondos-banco|Fondos en banco|corporal|60|triceps|pecho,delt-frontal|Manos en el borde del banco y piernas al frente.;Baja doblando los codos hacia atrás.;Empuja hasta estirar los brazos.|Alejar la cadera del banco.`,
  pierna: `
sentadilla|Sentadilla|barra|180|cuadriceps,gluteo|femoral,lumbar,aductor|Barra sobre el trapecio, pies a la anchura de los hombros.;Baja como si te sentaras, con las rodillas hacia las puntas.;Sube empujando con todo el pie.|Que las rodillas se junten o se levanten los talones.
prensa|Prensa|maquina|120|cuadriceps,gluteo|femoral,aductor|Espalda y cadera pegadas al respaldo.;Baja hasta unos 90 grados de rodilla.;Empuja sin bloquear las rodillas arriba.|Bajar tanto que se despegue la cadera.
hack|Sentadilla hack|maquina|120|cuadriceps|gluteo,femoral|Espalda apoyada y pies algo adelantados.;Baja despacio hasta pasar los 90 grados.;Sube sin bloquear las rodillas.|Despegar los talones.
zancadas|Zancadas con mancuernas|mancuerna|90|cuadriceps,gluteo|femoral|Da un paso largo y deja el tronco recto.;Baja hasta casi tocar el suelo con la rodilla de atrás.;Sube empujando con el pie de delante.|Dar un paso corto y cargar la rodilla.
bulgara|Sentadilla búlgara|mancuerna|90|cuadriceps,gluteo|femoral,aductor|Apoya el empeine de atrás en un banco.;Baja recto hasta que el muslo quede horizontal.;Sube con la pierna de delante.|Empujar con la pierna de atrás.
peso-muerto-rumano|Peso muerto rumano|barra|120|femoral,gluteo|lumbar|De pie, rodillas un poco dobladas y fijas.;Lleva la cadera atrás y baja la barra pegada a las piernas.;Sube apretando el glúteo.|Redondear la espalda para llegar más abajo.
extension-cuadriceps|Extensión de cuádriceps|maquina|60|cuadriceps||Rodilla alineada con el eje de la máquina.;Estira las piernas y aguanta un segundo.;Baja despacio.|Subir a golpes levantando la cadera.
curl-femoral|Curl femoral|maquina|75|femoral|gemelo|Rodilla justo fuera del cojín y cadera pegada.;Dobla las piernas llevando el rodillo al glúteo.;Baja en dos o tres segundos.|Levantar la cadera para ayudarse.
hip-thrust|Empuje de cadera|barra|120|gluteo|femoral|Parte alta de la espalda en el banco y barra en la cadera.;Sube la cadera hasta quedar en línea.;Aprieta el glúteo un segundo y baja.|Arquear la espalda en vez de subir con el glúteo.
gemelo|Elevación de gemelos|maquina|45|gemelo||Punta del pie en el escalón y talón fuera.;Sube todo lo que puedas y aguanta un segundo.;Baja despacio hasta notar el estiramiento.|Rebotar abajo.`,
  abdomen: `
crunch-polea|Crunch en polea|polea|45|abdomen|oblicuos|De rodillas, cuerda a los lados de la cabeza.;Dobla el tronco llevando los codos a los muslos.;Sube despacio sin estirar del todo.|Tirar con los brazos.
crunch-maquina|Crunch en máquina|maquina|45|abdomen|oblicuos|Ajusta el cojín a la altura del pecho.;Dobla el tronco apretando el abdomen.;Vuelve despacio.|Usar tanto peso que tiren los brazos.
elevacion-piernas|Elevación de piernas|corporal|60|abdomen|oblicuos|Colgado de la barra, sin balancearte.;Sube las piernas enrollando la cadera.;Baja despacio.|Coger impulso en cada repetición.
rueda|Rueda abdominal|corporal|60|abdomen|dorsal,oblicuos|De rodillas, brazos estirados y abdomen apretado.;Rueda hacia delante hasta donde controles.;Vuelve sin doblar los brazos.|Dejar que se hunda la espalda baja.`,
};

export const EJERCICIOS = Object.entries(TABLA).flatMap(([grupo, filas]) => filas.trim().split('\n').map((f) => {
  const [id, nombre, tipo, desc, p, s, tec, evita] = f.split('|');
  return { id, nombre, grupo, tipo, desc: +desc, p: p.split(','), s: s ? s.split(',') : [], tec: tec.split(';'), evita };
}));

const rutina = (id, nombre, lema, filas) => ({
  id, nombre, lema,
  ejercicios: filas.map(([ej, series, min, max]) => ({ ej, series, min, max, desc: EJERCICIOS.find((e) => e.id === ej).desc })),
});

export const RUTINAS = [
  rutina('pecho-a', 'Pecho A', 'Press pesado y tríceps', [
    ['press-banca', 4, 6, 10], ['press-inclinado-mancuernas', 3, 8, 12], ['cruce-poleas', 3, 10, 15], ['triceps-polea', 3, 10, 15], ['triceps-cabeza', 3, 10, 15]]),
  rutina('espalda-a', 'Espalda A', 'Anchura y bíceps', [
    ['jalon-pecho', 4, 8, 12], ['remo-barra', 3, 6, 10], ['remo-polea', 3, 8, 12], ['curl-barra', 3, 8, 12], ['curl-martillo', 3, 10, 15]]),
  rutina('hombro', 'Hombro', 'Hombro completo y abdomen', [
    ['press-hombro-mancuernas', 4, 8, 12], ['elevaciones-laterales', 4, 12, 15], ['contractora-inversa', 3, 12, 15], ['encogimientos', 3, 10, 15], ['crunch-polea', 3, 12, 15]]),
  rutina('pecho-b', 'Pecho B', 'Pecho alto y tríceps', [
    ['press-inclinado-barra', 4, 6, 10], ['press-pecho-maquina', 3, 8, 12], ['contractora', 3, 10, 15], ['press-frances', 3, 8, 12], ['triceps-polea', 3, 10, 15]]),
  rutina('espalda-b', 'Espalda B', 'Grosor y bíceps', [
    ['remo-mancuerna', 4, 8, 12], ['jalon-cerrado', 3, 8, 12], ['pullover-polea', 3, 10, 15], ['curl-inclinado', 3, 8, 12], ['curl-predicador', 3, 10, 15]]),
  rutina('pierna', 'Pierna', 'Cuádriceps, femoral y glúteo', [
    ['prensa', 4, 8, 12], ['peso-muerto-rumano', 3, 8, 12], ['extension-cuadriceps', 3, 10, 15], ['curl-femoral', 3, 10, 15], ['gemelo', 3, 10, 15]]),
];

// Ocho entrenos: una semana con 2 de pecho y otra con 2 de espalda.
export const ROTACION = ['pecho-a', 'espalda-a', 'hombro', 'pecho-b', 'espalda-b', 'pecho-a', 'hombro', 'espalda-a'];

export const PROGRAMAS = [
  { id: 'reparto', nombre: 'Tu reparto', dias: '4 a 5 días', texto: 'Pecho, espalda y hombro. Una semana repites pecho y la siguiente espalda.', rutinas: RUTINAS, orden: ROTACION },
  { id: 'reparto-pierna', nombre: 'Tu reparto con pierna', dias: '5 días', texto: 'El mismo reparto con un día de pierna en cada vuelta. Gasta más y ayuda a perder grasa.', rutinas: RUTINAS, orden: ['pecho-a', 'espalda-a', 'pierna', 'hombro', 'pecho-b', 'espalda-b', 'pierna', 'hombro'] },
  {
    id: 'ppl', nombre: 'Empuje, tirón y pierna', dias: '3 a 6 días', texto: 'El clásico: un día empujas, otro tiras y otro haces pierna.', orden: ['empuje', 'tiron', 'pierna-ppl'],
    rutinas: [
      rutina('empuje', 'Empuje', 'Pecho, hombro y tríceps', [['press-banca', 4, 6, 10], ['press-hombro-mancuernas', 3, 8, 12], ['press-inclinado-mancuernas', 3, 8, 12], ['elevaciones-laterales', 4, 12, 15], ['triceps-polea', 3, 10, 15]]),
      rutina('tiron', 'Tirón', 'Espalda, hombro posterior y bíceps', [['jalon-pecho', 4, 8, 12], ['remo-barra', 3, 6, 10], ['remo-polea', 3, 8, 12], ['face-pull', 3, 12, 15], ['curl-mancuernas', 3, 8, 12]]),
      rutina('pierna-ppl', 'Pierna completa', 'Cuádriceps, femoral y gemelo', [['sentadilla', 4, 6, 10], ['peso-muerto-rumano', 3, 8, 12], ['prensa', 3, 10, 15], ['curl-femoral', 3, 10, 15], ['gemelo', 4, 10, 15]]),
    ],
  },
  {
    id: 'torso-pierna', nombre: 'Torso y pierna', dias: '4 días', texto: 'Cada músculo dos veces por semana, con días más equilibrados.', orden: ['torso', 'pierna-tp', 'torso-2', 'pierna-tp'],
    rutinas: [
      rutina('torso', 'Torso A', 'Press y remo pesados', [['press-banca', 4, 6, 10], ['remo-barra', 4, 6, 10], ['press-hombro-mancuernas', 3, 8, 12], ['jalon-pecho', 3, 8, 12], ['curl-mancuernas', 2, 10, 15], ['triceps-polea', 2, 10, 15]]),
      rutina('pierna-tp', 'Pierna y abdomen', 'Pierna completa', [['prensa', 4, 8, 12], ['peso-muerto-rumano', 3, 8, 12], ['zancadas', 3, 8, 12], ['curl-femoral', 3, 10, 15], ['crunch-polea', 3, 12, 15]]),
      rutina('torso-2', 'Torso B', 'Más repeticiones', [['press-inclinado-mancuernas', 4, 8, 12], ['remo-polea', 4, 8, 12], ['elevaciones-laterales', 4, 12, 15], ['jalon-cerrado', 3, 10, 12], ['curl-martillo', 2, 10, 15], ['triceps-cabeza', 2, 10, 15]]),
    ],
  },
];

// Rangos: se suben con la experiencia que da cada entreno.
export const RANGOS = [
  { nombre: 'Hierro', nivel: 1, a: '#8d929b', b: '#4a4d55' },
  { nombre: 'Bronce', nivel: 5, a: '#e09a5f', b: '#7d4520' },
  { nombre: 'Plata', nivel: 10, a: '#eef1f5', b: '#8b939f' },
  { nombre: 'Oro', nivel: 18, a: '#ffd76a', b: '#a86c0c' },
  { nombre: 'Platino', nivel: 28, a: '#b9f0ea', b: '#3d8f8b' },
  { nombre: 'Titanio', nivel: 40, a: '#c7b8ff', b: '#5a47a8' },
];

export const LOGROS = [
  { id: 'entrenos', nombre: 'Entrenos', unidad: 'entrenos', metas: [1, 5, 10, 25, 50, 100, 200, 365] },
  { id: 'racha', nombre: 'Racha', unidad: 'semanas seguidas', metas: [2, 4, 8, 12, 26, 52] },
  { id: 'toneladas', nombre: 'Toneladas movidas', unidad: 'toneladas', metas: [5, 10, 25, 50, 100, 250, 500, 1000] },
  { id: 'records', nombre: 'Récords', unidad: 'récords', metas: [1, 5, 10, 25, 50, 100, 200] },
];
