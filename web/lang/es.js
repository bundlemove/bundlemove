// Spanish texts of the dashboard. Same keys as TEXT in web/i18n.js and the names in reference/catalog.json.
export const TEXT = {
  skip: 'Ir al contenido',
  view: 'Vista', view_customer: 'Cliente', view_owner: 'Operador', self_p: 'Usted mismo busca una furgoneta. En la vista de operador puede agrupar esta carga y consultar a transportistas.', self_go: 'Ir a la vista de operador',
  nav_today: 'Hoy', nav_new: 'Nuevo transporte', nav_requests: 'Solicitudes', nav_bundles: 'Grupos', nav_movers: 'Transportistas', nav_outbox: 'Bandeja de salida',
  locked_h: 'Este panel está bloqueado', locked_p: 'Aquí están sus direcciones, por eso el panel solo se abre con su clave. Vuelva a ejecutar «npm start» en la carpeta de Bundlemove: así se abre el panel con la clave.',
  back: 'Atrás', save: 'Guardar', saved: 'Guardado', cancel: 'Cancelar', open: 'Abrir', remove: 'Quitar', copy: 'Copiar texto', copied: 'Copiado', edit: 'Editar',
  first_h: 'Todavía no hay transportes', first_p: 'Cuando haya rellenado una solicitud, la encontrará aquí. Podrá modificarla o eliminarla.',
  new_p: 'Sus datos se guardan a medida que los escribe. No se envía nada hasta que usted lo indique.', del: 'Eliminar', edit_move: 'Editar este transporte',
  hello_h: '¿Solo unos pocos muebles? Comparta la furgoneta.',
  hello_p: 'Indique qué hay que llevar y adónde. Bundlemove busca a otras personas con la misma ruta para que compartan el precio del viaje.',
  hello_own: 'Indique qué hay que llevar y adónde. Encuentra transportistas cerca, les pide precio y compara sus respuestas. Su solicitud dice que le va bien compartir la furgoneta con otras cargas.',
  today_needs: '{n} asuntos pendientes', today_need1: 'Un asunto pendiente', today_quiet: 'Ahora mismo no tiene nada pendiente',
  needs_h: 'Pendiente', moves_h: 'Sus transportes', events_h: 'Qué ha pasado',
  n_finish: '{route}: faltan {n} respuestas', n_notfound: 'Aún no hay furgoneta para {route}. Decida cómo quiere continuar.', n_deadline: '{n} solicitudes necesitan una oferta en los próximos 7 días', n_deadline1: 'Una solicitud necesita una oferta en los próximos 7 días',
  n_bundles1: 'Un grupo posible, {km} menos', n_approve1: 'Un mensaje por aprobar', n_mail1: 'Un mensaje aprobado por enviar', n_quotes1: 'Grupo {id}: ha llegado un presupuesto',
  n_finish1: '{route}: falta una respuesta', n_send: '{route} está listo para enviar', n_offer: 'Oferta para {route}', n_handover: '{route} está confirmado. Dé su dirección al transportista.',
  n_bundles: '{n} grupos posibles, {km} menos', n_approve: '{n} mensajes por aprobar', n_mail: '{n} mensajes aprobados por enviar', n_quotes: 'Grupo {id}: {n} presupuestos para comparar',
  stat_open: 'Cargas a la espera de furgoneta', stat_saved: 'Kilómetros ahorrados con grupos confirmados',
  edit_h: 'Revise su transporte', from_h: 'Recogida', to_h: 'Entrega', area: 'Código postal o ciudad', floor: 'Piso', floor_none: 'Elija una opción', fl_b: 'Sótano', fl_0: 'Planta baja', fl_n: 'Piso {n}', fl_6: 'Piso 6 o superior',
  lift: 'Ascensor', lift_unknown: 'No lo sé', lift_none: 'Sin ascensor', lift_small: 'Pequeño, de 2 a 4 personas', lift_medium: 'Mediano, de 4 a 8 personas', lift_large: 'Grande, más de 8 personas',
  building: 'Edificio', b_none: 'Sin indicar', b_front: 'Edificio delantero', b_back: 'Edificio interior', b_side: 'Ala lateral', b_house: 'Casa unifamiliar', carry: 'Metros de la puerta al vehículo', parking: 'Reservar aparcamiento (zona de Halteverbot)',
  when_h: 'Cuándo', date_from: 'Primer día posible', date_to: 'Último día posible', when_hint: 'Cuantos más días, más posibilidades de compartir furgoneta. Máximo 14.', slot: 'Hora del día', slot_any: 'Me da igual', slot_morning: 'De 7 a 12 h', slot_midday: 'De 12 a 16 h', slot_evening: 'De 16 a 21 h', stops: 'Paradas adicionales',
  what_h: 'Qué', add_item: 'Añadir muebles', add_ph: 'Sofá, escritorio, bicicleta…', add_own: 'Añadir «{q}» como objeto propio', own_dims: 'Ancho × fondo × alto en cm', w: 'Ancho', d: 'Fondo', h: 'Alto', boxes: 'Cajas de mudanza', small: 'Objetos pequeños de menos de 20 kg', less: 'Uno menos: {x}', more: 'Uno más: {x}',
  special_h: '¿Hay algo especial?', sp_over80: 'Un objeto de más de 80 kg', sp_piano: 'Piano', sp_sbs_fridge: 'Frigorífico de dos puertas (side by side)', sp_glass: 'Muebles de cristal',
  extra_h: 'Ayuda que desea', sv_pack: 'Embalar cajas', sv_unpack: 'Desembalar cajas', sv_dismantle: 'Desmontar muebles', sv_reassemble: 'Montar muebles', sv_storage: 'Almacenamiento', sv_disposal: 'Retirada de objetos viejos', note: 'Sus notas', note_hint: 'Se quedan en este ordenador. Los transportistas no las ven.', region_of: 'zona de {x}',
  est_large: 'A partir de {v} suele convenir más una furgoneta propia.', vol: '{v} de {max} en la furgoneta',
  miss_h: 'Falta por indicar', miss_from_area: 'Dónde se recoge', miss_to_area: 'Adónde va', miss_date: 'Qué días le convienen', miss_date_past: 'Una fecha que no haya pasado', miss_date_long: 'Un plazo de 14 días como máximo', miss_date_far: 'Una fecha dentro de los próximos doce meses', miss_items: 'Qué se transporta', miss_from_floor: 'Piso de recogida', miss_to_floor: 'Piso de entrega', miss_from_lift: 'Ascensor en la recogida', miss_to_lift: 'Ascensor en la entrega',
  check_send: 'Continuar', del_move: 'Eliminar este transporte', del_sure: '¿Eliminar este transporte y todo lo que se ha guardado sobre él? Si ya se envió, también se retirará.', del_here: 'No se pudo retirar: {why} ¿Eliminar de todos modos todo lo que hay en este ordenador?', deleted: 'Eliminado',
  send_h: 'Vea exactamente qué sale de este ordenador', keep_h: 'Se queda en este ordenador', keep_p: 'Usted mismo da estos datos al transportista cuando haya aceptado una oferta.', goes_h: 'Llega a Bundlemove y a los transportistas', goes_p: 'Un número aleatorio en lugar de su nombre. Solo vale para este transporte y no está vinculado a ninguna cuenta.',
  p_name: 'Nombre', p_email: 'Correo electrónico', p_phone: 'Teléfono', p_from: 'Dirección de recogida', p_to: 'Dirección de entrega', p_street: 'Calle y número', p_extra: 'Nombre en el timbre, entrada', p_plz: 'Código postal', p_city: 'Ciudad', p_notyet: 'aún no hace falta',
  b_id: 'Número', b_from: 'Desde', b_to: 'Hasta', b_when: 'Cuándo', b_what: 'Carga', b_extra: 'Extras', b_vol: 'Volumen',
  c_map: 'Opcional: mostrar mi transporte en el mapa de la web de Bundlemove. Los visitantes solo ven las dos regiones, la cantidad aproximada, cuántos días son posibles y si se ha encontrado furgoneta.',
  c_share: 'Bundlemove puede transmitir en mi nombre los datos de la derecha a empresas de transporte, solos o junto con otras cargas, pedirles un precio mejor y enviarme sus ofertas. Puedo revocarlo en cualquier momento eliminando el transporte.', c_broker: 'Entiendo que Bundlemove solo actúa como intermediario y no promete ningún precio, transportista ni resultado. El contrato de transporte lo celebro con la empresa de transporte, que es la que responde del transporte.',
  send_hub: 'Que Bundlemove busque una furgoneta', send_self: 'Buscar una furgoneta por mi cuenta', sent: 'Enviado',
  st_draft: 'Borrador', st_open: 'Buscando furgoneta', st_bundled: 'Consultando a transportistas', st_offered: 'Hay una oferta', st_accepted: 'Aceptado por usted', st_confirmed: 'Confirmado', st_done: 'Terminado', st_planned: 'Planificado', st_asking: 'Consultando a transportistas', st_declined: 'Rechazado',
  track_h: 'Estado actual', ex_open: 'Estamos buscando cargas con la misma ruta.', ex_bundled: 'Su carga está en un grupo. Se está pidiendo precio a los transportistas.', ex_accepted: 'Usted ha aceptado. Quedará confirmado cuando acepten todas las personas del grupo.', ex_done: 'Este transporte ha terminado.', refresh: 'Ver si hay novedades', reopened: 'Alguien ha rechazado la oferta, así que la búsqueda continúa.',
  offer_h: 'Su oferta', offer_by: '{mover}, {city}, el {day}', offer_loads: '{n} cargas comparten esta furgoneta. Esta es su parte.', offer_solo: 'Solo su carga en esta furgoneta.', insured_y: 'Según el transportista, la carga está asegurada', insured_n: 'No se indica nada sobre el seguro. Pregunte antes de aceptar.', accept: 'Aceptar', decline: 'Rechazar', accept_sure: '¿Aceptar esta oferta de {eur}? Cuando todos hayan aceptado, la furgoneta quedará reservada.',
  hand_h: 'Dé su dirección a {mover}', hand_p: 'Este mensaje va directamente de su correo al transportista. Bundlemove no lo ve.', hand_mail: 'Abrir en mi programa de correo', hand_nomail: 'No se conoce ningún correo electrónico. Llame al {phone} o copie el texto.',
  rq_h: 'Todas las solicitudes', rq_p: 'Si 14 días antes del transporte no hay ninguna oferta, la persona recibe un aviso en su aplicación. Las más urgentes aparecen arriba.', rq_none: 'Todavía no hay solicitudes', rq_none_p: 'Aparecerán aquí en cuanto alguien envíe una.', rq_nomatch: 'Ninguna solicitud coincide',
  rf_all: 'Todas', rf_soon: 'Decidir en 7 días', rf_told: 'Sin furgoneta', rf_waiting: 'En espera', rf_offered: 'Con oferta', rf_confirmed: 'Confirmadas', rf_past: 'Pasadas',
  rq_find: 'Buscar número o lugar', rq_req: 'Solicitud', rq_dates: 'Fecha', rq_stage: 'Estado', rq_notice: 'Aviso de 14 días', rq_details: 'Detalles', rq_fits: 'Encaja en un grupo', rq_bundle: 'Grupo {id}', rq_expired: 'Fecha pasada', rq_waiting: 'A la espera de furgoneta',
  nt_by: 'Fecha límite para la oferta: {day}', nt_left: 'quedan {n} días', nt_left1: 'queda 1 día', nt_got: 'Avisado en la aplicación', nt_not: 'Aún sin avisar', nt_short: 'Llegó con menos de 14 días de antelación', nt_none: 'No hace falta', tell: 'Avisar ahora', tell_sure: '¿Avisar ahora a esta persona de que no se ha encontrado furgoneta?', told_ok: 'Su aplicación lo mostrará en la próxima consulta',
  nf_h: 'Aún no se ha encontrado furgoneta', nf_p: 'Su transporte es el {day}. Todavía no hay ninguna oferta, así que conviene prever otra solución. Estas son sus opciones:', nf_dates: 'Cambiar las fechas y volver a enviar', nf_keep: 'Seguir buscando', nf_own: 'Reservar una furgoneta solo para usted. Pida precio a dos o tres transportistas.', nf_dates_p: 'Con más días posibles es más fácil compartir furgoneta.', nf_kept: 'Aún no se ha encontrado furgoneta. La búsqueda continúa. Si llega una oferta, la verá aquí.', nf_sure: '¿Retirar la solicitud para modificarla? Podrá volver a enviarla enseguida.',
  wt_p: 'Si el {day} todavía no hay ninguna oferta, se le avisará aquí.', wt_short: 'Faltan menos de 14 días para su transporte. Tenga preparada otra solución por si no aparece ninguna furgoneta.', wt_note: 'Bundlemove no conoce ni su correo electrónico ni su teléfono. La aplicación tiene que estar abierta para avisarle, así que lo más seguro es un recordatorio en el calendario.', wt_cal: 'Añadir recordatorio al calendario', wt_push: 'Avisarme en este ordenador', wt_push_ok: 'Los avisos están activados mientras Bundlemove esté abierto en el navegador', wt_push_no: 'El navegador bloquea los avisos de esta página.',
  cal_title: 'Bundlemove: ¿hay furgoneta para {route}?', cal_text: 'Abra Bundlemove y consulte el transporte {id}. Si aún no hay oferta, cambie las fechas o reserve otra furgoneta.',
  auto_h: 'Preguntar automáticamente a transportistas', auto_p: 'En cuanto una furgoneta está bastante llena o queda poco tiempo, la solicitud sale por correo a un máximo de 10 transportistas cercanos al trayecto. No contiene nombres ni direcciones. Usted recibe un correo cada vez.', auto_from: 'Se envía desde {box}.', auto_box: 'Configure primero su correo. Ejecute este comando en su ordenador:', auto_on: 'Activar', auto_off: 'Desactivar', auto_is: 'Activado', auto_sure: 'A partir de ahora, las solicitudes salen a los transportistas sin preguntarle antes. ¿Activar?', bk_full: '{n} % de ocupación', bk_areas: 'Zonas de parada: {n}', bk_r_full: 'Lista: bastante llena', bk_r_date: 'Lista: queda poco tiempo', bk_open: 'Admite más mudanzas hasta el {day}', bk_movers: 'Transportistas comprobados y asegurados cercanos: {n}', bk_hand: 'Este viaje ya se deshizo una vez, por eso espera su decisión.', out_auto: 'Sale automáticamente', ev_auto_on: 'Consultas automáticas activadas', ev_auto_off: 'Consultas automáticas desactivadas', ev_bucket_asked: 'Transportistas consultados automáticamente', e_no_mailbox: 'Configure primero su correo.',
  b_p: 'Para ello, conecte primero Gmail, Microsoft 365 u otro correo. En Claude: Configuración, Conectores. Después diga: «Mi correo está conectado».', b_ok_h: 'Su correo está conectado: {box}', b_ok_p: 'Diga a Claude: «Pide presupuesto a transportistas». Verá el mensaje una vez y dirá que sí. Entonces Claude lo enviará a un máximo de {n} transportistas cercanos.', b_yes: 'Ha dicho que sí. Claude ya puede enviarlo.', box_gmail: 'Gmail', box_microsoft: 'Microsoft 365', box_other: 'otro proveedor', s_h: 'Transportistas consultados: {n}. Respuestas: {k}.', s_p: 'Las ofertas aparecen aquí con el transportista, el precio y el día. Diga a Claude: «¿Han contestado los transportistas?»', s_old: 'Ha cambiado su mudanza desde entonces. Los transportistas conocen la versión anterior. Pida a Claude que envíe la nueva.', s_hand: 'Prefiero consultarlos yo', r_h: 'Quién ha recibido mi solicitud', r_none: 'Nadie hasta ahora.', n_sent: '{route}: {n} transportistas consultados, {k} han contestado.', n_sent1: '{route}: un transportista consultado, respuestas: {k}.', n_offers: '{route}: {n} ofertas para elegir.', n_offers1: '{route}: ha llegado una oferta.', ev_own_yes: 'Solicitud autorizada',
  bundles_h: 'Cargas que pueden compartir furgoneta', bundles_p: 'Los mismos días, espacio suficiente y un viaje claramente más corto que llevar cada carga por separado.', sug_h: 'Furgonetas que se están llenando', sug_none: 'De momento no hay cargas que encajen. Las nuevas propuestas aparecerán aquí automáticamente.', loads: '{n} cargas', load1: '1 carga', saves: '{a} en lugar de {b}', make: 'Agrupar', running_h: 'En curso', open_h: 'A la espera de furgoneta', alone: 'Consultar solo para esta carga', bundle_n: 'Grupo {id}',
  route_h: 'Ruta', load: 'Cargar {x}', unload: 'Descargar {x}', in_van: 'En la furgoneta', dissolve: 'Deshacer grupo', dissolve_sure: '¿Deshacer este grupo? Sus cargas volverán a quedar en espera.',
  ask_h: 'Consultar a transportistas', ask_p: 'Se prepara un borrador para cada uno en la bandeja de salida. No se envía nada sin su aprobación.', ask_btn: 'Escribir solicitudes', ask_none: 'Todavía no hay transportistas cerca de esta ruta.', ask_find: 'Buscar transportistas', asked: 'consultado', written: '{n} borradores en la bandeja de salida', away: 'a {n}',
  quotes_h: 'Presupuestos', quote_add: 'Introducir un presupuesto', q_mover: 'Transportista', q_total: 'Precio total ({cur})', q_day: 'Día', q_ins: 'La carga está asegurada', q_note: 'Nota', q_split: 'Reparto por carga', choose: 'Ofrecer este', choose_sure: '¿Ofrecer a cada persona su parte de {eur}?', chosen: 'elegido', mark_done: 'El transporte ha terminado', ans_h: 'Respuestas',
  movers_h: 'Transportistas', movers_p: 'Busque gratis en OpenStreetMap o añada los que ya conoce. Compruebe usted mismo la licencia y el seguro antes de marcarlos.', find_near: 'Buscar empresas de mudanzas cerca de', find: 'Buscar', found: '{n} transportistas nuevos añadidos', m_add: 'Añadir un transportista', m_name: 'Empresa', m_cap: 'Capacidad de la furgoneta en m³', m_lic: 'Licencia comprobada', m_ins: 'Seguro comprobado', m_no: 'No contactar', m_web: 'Sitio web', osm: 'Datos del mapa © colaboradores de OpenStreetMap', movers_none: 'Todavía no hay transportistas',
  outbox_h: 'Bandeja de salida', outbox_p: 'Lea, apruebe y envíe después desde su propio programa de correo.', outbox_none: 'No hay nada pendiente', ms_draft: 'Pendiente de su aprobación', ms_approved: 'Aprobado, aún sin enviar', ms_sent: 'Enviado', ms_rejected: 'Descartado', approve: 'Aprobar', reject: 'Descartar', mail_open: 'Abrir en el programa de correo', mark_sent: 'Ya lo he enviado', no_mail: 'Sin correo electrónico. Pruebe con {x}', subject: 'Asunto', text: 'Texto',
  a_self: 'Consultar yo a los transportistas',
  pr_h: 'Precios de los transportistas', pr_none: 'Todavía ninguno. Aquí solo aparece un precio cuando lo ha dado un transportista.', re_h: '¿Adónde deben responder los transportistas?', re_p: 'Los transportistas envían sus precios por correo electrónico. Su dirección aparece en la solicitud. Se guarda cifrada en este ordenador y solo la ven los transportistas a los que escribe.', re_f: 'Su correo electrónico', re_ok: 'Aparece en la solicitud', re_need: 'Indique primero su correo electrónico para que los transportistas sepan adónde responder.', re_auto: 'Si Claude envía la solicitud, las respuestas llegan al correo que ha conectado con Claude.', a_notyet: 'De OpenStreetMap o añadidos por usted. Todavía no se ha preguntado a nadie de esta lista y nadie ha dado un precio.',
  w_self_h: 'Enviarlo usted', w_self_p: 'Busque transportistas, marque los que le gusten y envíe la solicitud desde su propio programa de correo. No necesita nada más.', w_auto_h: 'Dejar que lo haga Claude', w_auto_p: 'Claude busca y comprueba a los transportistas, envía su solicitud, reúne las respuestas y compara los precios. La oferta la elige usted.', w_sent_h: '¿Ha enviado el correo?', w_sent_p: 'Pulse primero enviar en su programa de correo. Si no se ha abierto ninguna ventana, copie el texto de abajo y envíelo usted. Los transportistas solo cuentan como consultados cuando diga que sí aquí.', w_sent_y: 'Sí, enviado', w_sent_n: 'No enviado',
  a_h: 'Pedir precio a transportistas',
  a_p: 'Busque empresas de mudanzas cerca y envíeles su solicitud. Sale de su propio correo y las respuestas le llegan a usted.',
  a_p2: 'Su solicitud sale de su propio correo y las respuestas le llegan a usted.', a_find: 'Buscar empresas de mudanzas cerca de {x}',
  a_osm: 'A OpenStreetMap solo llegan las localidades, nada más sobre su mudanza.',
  a_none: 'OpenStreetMap no tiene ninguna empresa de mudanzas en 100 km a la redonda. Si conoce alguna, añádala abajo.',
  a_near: 'Cerca de {town}',
  a_km: 'A {km} de {town}',
  a_more: '{n} más',
  a_mail: 'Escribir un correo a {n} transportistas',
  a_mail1: 'Escribir un correo a un transportista',
  a_bcc: 'Hasta {n} a la vez. Los transportistas no se ven entre sí.',
    a_pasted: 'El texto está copiado. Péguelo en el correo.',
  a_text: 'Lo que leen los transportistas',
  a_lang: 'Idioma de la solicitud',
  a_mark: 'Ya he preguntado',
  a_quotes: 'Precios recibidos',
  a_asked: 'Consultados, sin respuesta todavía',
  a_price: 'Anotar su precio',
  a_no: 'Sin oferta',
  a_nos: 'Sin oferta: {n}',
  a_undo: 'Al final no lo envié',
  a_back: 'Al final respondieron',
  a_book: 'Elegir a este transportista',
  a_sure: '¿Elegir a {name} por {eur}? Todavía no se envía nada. En la página siguiente les da su dirección.',
  a_check: 'Cualquiera puede añadir una empresa a OpenStreetMap. Mire la licencia y las opiniones antes de elegir. De lo que una empresa dice de sí misma, por ejemplo sobre su seguro, responde ella.',
  a_ex: 'Ha elegido a este transportista. Envíele su dirección y confirme el día.',
  a_unbook: 'Deshacer la elección',
  a_unsure: '¿Deshacer la elección? No se avisa a nadie automáticamente. Si el transportista ya lo sabe, avísele usted.',
  n_replies: '{route}: {n} transportistas consultados. Anote aquí sus precios.',
  n_replies1: '{route}: un transportista consultado. Anote aquí su precio.',
  ev_own_found: 'Búsqueda de transportistas',
  ev_own_asked: 'Transportistas consultados',
  ev_own_booked: 'Transportista elegido',
  e_need_contact: 'Indique una empresa y un correo, teléfono o sitio web.',
  e_bad_own_quote: 'Indique un precio y un día a partir de hoy.',
  ev_move_created: 'Transporte creado', ev_move_updated: 'Transporte completado por su agente', ev_move_reopened: 'Solicitud retirada para modificarla', ev_notice_given: 'Persona avisada: aún sin furgoneta', ev_move_deleted: 'Transporte eliminado', ev_sent_hub: 'Solicitud enviada a Bundlemove', ev_sent_self: 'Búsqueda iniciada', ev_brief_received: 'Carga recibida', ev_bundle_created: 'Grupo creado', ev_bundle_dissolved: 'Grupo deshecho', ev_movers_found: 'Búsqueda de transportistas realizada', ev_requests_written: 'Solicitudes escritas', ev_message_approved: 'Mensaje aprobado', ev_message_sent: 'Mensaje enviado', ev_message_rejected: 'Mensaje descartado', ev_message_draft: 'Aprobación retirada', ev_quote_added: 'Presupuesto introducido', ev_offers_made: 'Partes ofrecidas', ev_offer_accepted: 'Oferta aceptada', ev_offer_declined: 'Oferta rechazada', ev_bundle_confirmed: 'Furgoneta confirmada', ev_bundle_done: 'Transporte terminado',
  area_unknown: 'No reconocemos «{q}». Compruebe el país o introduzca la ciudad mayor más cercana.', hits: '{n} sugerencias. Elija con las teclas de flecha.', print: 'Imprimir', copy_move: 'Usar para un transporte nuevo', copied_move: 'Copiado. Elija nuevas fechas.', decline_sure: '¿Rechazar esta oferta? La búsqueda empieza de nuevo, también para quienes comparten la furgoneta con usted.',
  n_service_down: "No se puede acceder al servicio en este momento. Solo ve sus propios transportes.", n_past: '{route}: las fechas han pasado y no se encontró furgoneta', past_h: 'Las fechas han pasado', past_p: 'No se encontró furgoneta a tiempo. Puede elegir otras fechas y volver a enviar la solicitud, o eliminarla.', hand_miss: 'Para el mensaje al transportista aún falta:', hand_contact: 'Contacto del transportista: {x}', hand_done: 'Ya ha dado su dirección al transportista.',
  data_h: 'Sus datos', data_p: 'Guarde todos sus transportes en un archivo, como copia de seguridad o para usarlos en otro ordenador. Contiene su nombre y sus direcciones y no está cifrado, así que guárdelo en un lugar seguro.', data_p0: '¿Tiene un archivo con sus transportes, por ejemplo de otro ordenador? Puede cargarlo aquí.', data_save: 'Guardar en un archivo', data_load: 'Cargar un archivo', data_del: 'Eliminar todo', data_sure: '¿Eliminar todos sus transportes con todos los nombres, direcciones y datos? Las solicitudes enviadas se retiran. Esto no se puede deshacer.', data_in: 'Transportes cargados: {n}', data_hub: 'Hay transportes de este archivo en este servicio:\n{hub}\n\n¿Los envió usted allí? Con Aceptar, esta aplicación consulta allí las novedades. Con Cancelar vuelven como borradores.', data_same: 'Nada nuevo. Todos los transportes de este archivo ya están aquí.',
  rq_csv: 'Guardar esta lista como tabla', m_find: 'Buscar empresa o lugar', m_del_sure: '¿Quitar {name}? También se eliminan los mensajes y presupuestos de este transportista.',
  e_mover_busy: 'Este transportista tiene una oferta en curso o un transporte confirmado. Termínelo primero.', e_bad_file: 'Este archivo no fue guardado por Bundlemove.', e_offline: 'Bundlemove ya no está en marcha y no se guarda nada. Deje esta página abierta, vuelva a iniciar Bundlemove con «npm start» y repita el último paso.',
  e_generic: 'No ha funcionado. Inténtelo de nuevo.', e_consent: 'Marque primero las dos casillas.', e_incomplete: 'Todavía faltan algunos datos.', e_hub_unreachable: 'No se puede conectar con el servicio de Bundlemove. No se ha cambiado nada.', e_hub_not_found: 'El servicio de Bundlemove no conoce esta solicitud.', e_bad_hub: 'La dirección debe empezar por https://', e_brief_taken: 'Una de estas cargas ya está en otro grupo.', e_cannot_share: 'Estas cargas no caben en una misma furgoneta los mismos días.', e_already_confirmed: 'Esto ya está confirmado. Acuérdelo directamente con el transportista.', e_bad_mover: 'Introduzca una empresa y una localidad, o un código postal alemán.', e_bad_email: 'Compruebe la dirección de correo electrónico.', e_bad_area: 'Elija un país e introduzca una localidad, o un código postal alemán.', e_bad_quote: 'Elija un transportista e introduzca un precio.', e_quote_day: 'El día debe ser válido para todas las cargas.', e_osm_unreachable: 'OpenStreetMap no responde. Inténtelo de nuevo en un minuto.', e_wrong_step: 'Eso ya no es posible en este punto.', e_no_offer: 'Esta oferta ya no está disponible.', e_slow_down: 'Demasiadas solicitudes. Espere un minuto.', e_not_found: 'Esto ya no existe.',
  country: 'País',
  town: 'Ciudad o municipio',
  fl_us: 'Piso 1 (a nivel de la calle)',
  fl_us6: 'Piso 7 o superior',
  no_road: 'Entre estos dos lugares no puede circular ninguna furgoneta. Ese traslado va por barco o avión, y Bundlemove no lo organiza.',
  miss_no_road: 'Dos lugares entre los que pueda circular una furgoneta',

  customs: 'Este transporte cruza una frontera aduanera. Los enseres suelen poder entrar sin aranceles, pero hacen falta documentos. Pregunte en la aduana del país al que se muda.',
  b_customs: 'Aduana',
  b_customs_y: 'cruza una frontera aduanera',
  src_places: 'Localidades: GeoNames, CC BY 4.0.',
  sv_paint: 'Pintar',
  sv_clean: 'Limpiar el piso antiguo',
  sv_kitchen: 'Desmontar y montar la cocina',
  permit_h: 'Consultar a transportistas en mi nombre',
  permit_p: 'Permito que Bundlemove y mi asistente pidan presupuestos en mi nombre para cada mudanza que complete aquí: a un máximo de {n} transportistas por mudanza, a otros en lugar de los que rechacen, y a cada uno una vez un precio mejor. Los transportistas reciben la localidad, en Alemania con su código postal, las plantas, los días, los objetos, el volumen y mi correo electrónico, para que puedan responder. No reciben mi nombre, mi calle ni mi teléfono.',
  permit_p2: 'Yo decido sobre cada oferta. De lo que un transportista dice de sí mismo, por ejemplo que está asegurado, responde él, y a una empresa real se le cree. Nadie me promete un precio, un transportista ni un buen resultado, y acepto el resultado tal como sea. Puedo retirar este permiso aquí en cualquier momento.',
  permit_on: 'Lo permito',
  permit_off: 'Retirar el permiso',
  permit_is: 'Permitido desde el {day}',
  chk_ok: 'Comprobado',
  chk_unclear: 'No confirmado del todo',
  chk_warning: 'Advertencia',
  chk_none: 'Sin comprobar',
  chk_note: 'Es lo que decían páginas públicas ese día. Aun así, un transportista puede ser deshonesto o incumplir lo prometido.',
  chk_on: 'Consultado el {day}',
  chk_company: 'Empresa real',
  chk_licence: 'Licencia',
  chk_insurance: 'Asegura la carga',
  v_yes: 'sí',
  v_no: 'no',
  v_not_found: 'no encontrado',
  f_broker: 'solo reenvía solicitudes y no transporta',
  f_no_company: 'sin nombre de empresa o dirección',
  f_closed: 'cerrada',
  f_deposit: 'pide dinero antes del viaje',
  f_name_differs: 'el nombre no coincide con el registro',
  f_bad_reports: 'varias quejas graves',
  stars: '{s} de 5 estrellas, {n} opiniones ({x})',
  also: 'También ofrece: {x}',



























  talked: 'se pidió un precio mejor',
  words_h: 'Un mensaje de un transportista',
  words_p: 'Es un breve resumen. Bundlemove solo lo transmite y no lo ha comprobado. Para responder, modifique su solicitud y vuelva a enviarla. No pague nunca antes del viaje.',













































  stop_h: 'Detenerlo todo',
  stop_p: 'Con un clic deja de salir todo en su nombre: ni solicitudes a transportistas, ni negociación de precios, ni búsqueda de respuestas, ni viaje compartido. Las solicitudes en un servicio se retiran y su permiso termina.',
  stop_do: 'Detenerlo todo ahora',
  stopped_h: 'Todo está detenido',
  stopped_p: 'Desde el {day} no sale nada más en su nombre, y su asistente no puede consultar a transportistas, negociar ni buscar respuestas.',
  stopped_sent: 'Lo que ya se ha enviado no se puede recuperar. Transportistas con una solicitud: {n}. Los encontrará abajo, en «Sus datos». Escríbales si ya no desea su respuesta.',
  stopped_none: 'Ningún transportista ha recibido una solicitud desde su correo.',
  stopped_left: 'Aún sin retirar: {x}. El servicio no ha respondido o el transporte ya está acordado. La aplicación lo intenta de nuevo cada hora mientras está abierta.',
  stop_again: 'Volver a activar',
  stop_again_p: 'Su permiso anterior sigue terminado. Antes de que vuelva a salir algo, se le preguntará de nuevo.',
  e_stopped: 'Lo ha detenido todo. Vuelva a activarlo primero en la página Hoy.',
  ev_all_stopped: 'Todo detenido',
  ev_all_started: 'Activado de nuevo',
  nf_self_sure: '¿Retirar la solicitud y preguntar usted mismo a los transportistas? En el servicio no queda nada.',
  nf_ask_p: 'Su propio asistente puede pedir a transportistas un viaje solo para usted, desde su correo.',
  send_full: 'Su carga llena una furgoneta por sí sola, así que no necesita compartir. Pregunte directamente a los transportistas con su propio asistente. Así no llega nada a ningún servicio.',
  goes_own: 'Los nombres que escribió para sus propias cosas se sustituyen por «otro mueble». Los transportistas ven el tamaño.',
  own_thing: 'otro mueble',
  ev_mandate_on: 'Ha permitido consultar a transportistas',
  ev_mandate_off: 'Permiso retirado',
  ev_own_checked: 'Se consultó un transportista',
  ev_own_haggled: 'Se pidió un precio mejor',

  ev_message_sent: 'Solicitudes enviadas',







  e_bad_rating: 'Una valoración necesita de 1 a 5 estrellas, el número de opiniones y la fuente.',
};

export const ITEMS = {
  sofa3: 'Sofá (3 plazas)', sofa2: 'Sofá (2 plazas)', armchair: 'Sillón', coffee_table: 'Mesa de centro', tv: 'Televisor (hasta 55")', tv_stand: 'Mueble de TV', bookcase: 'Estantería', floor_lamp: 'Lámpara de pie', rug: 'Alfombra (mediana)', sound: 'Equipo de sonido',
  dining_table: 'Mesa de comedor', dining_chair: 'Silla de comedor', bed: 'Estructura de cama', mattress: 'Colchón', bedside: 'Mesita de noche', wardrobe_l: 'Armario ropero (grande)', wardrobe_s: 'Armario ropero (pequeño)', drawers: 'Cómoda', vanity: 'Tocador', mirror: 'Espejo (grande)',
  desk: 'Escritorio', office_chair: 'Silla de oficina', computer: 'Ordenador / monitor', printer: 'Impresora', filing: 'Archivador', kitchen_table: 'Mesa de cocina (pequeña)', fridge: 'Frigorífico', freezer: 'Congelador', dishwasher: 'Lavavajillas', microwave: 'Microondas', coffee_machine: 'Cafetera', oven: 'Cocina / horno',
  washer: 'Lavadora', dryer: 'Secadora', vacuum: 'Aspiradora', ironing: 'Tabla de planchar', shoe_rack: 'Zapatero', suitcase: 'Maleta grande', bags: 'Equipaje / bolsas', artwork: 'Obras de arte / marcos', plant: 'Planta (mediana)', bicycle: 'Bicicleta',
  garden_tools: 'Herramientas de jardín', mower: 'Cortacésped', bbq: 'Barbacoa', garden_table: 'Mesa de jardín', garden_chair: 'Silla de jardín', treadmill: 'Cinta de correr', weights: 'Pesas / mancuernas', cot: 'Cuna', stroller: 'Cochecito de bebé', toys: 'Juguetes (caja)', pet_cage: 'Jaula para mascotas', guitar: 'Guitarra', piano: 'Piano',
};

export const ROOMS = {
  living: 'Sala de estar', dining: 'Comedor', bedroom: 'Dormitorio', office: 'Oficina', kitchen: 'Cocina', laundry: 'Lavadero', personal: 'Objetos personales', decor: 'Decoración', outdoor: 'Exterior', sport: 'Deporte', kids: 'Bebés y niños', pets: 'Mascotas', music: 'Música',
};
