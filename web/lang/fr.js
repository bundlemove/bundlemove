// French texts of the dashboard. Keys as in web/i18n.js and reference/catalog.json; check with: node scripts/check-lang.mjs fr
export const TEXT = {
  skip: 'Aller au contenu',
  view: 'Vue', view_customer: 'Client', view_owner: 'Exploitant', self_p: 'Vous cherchez vous-même un fourgon. Dans la vue exploitant, regroupez ce chargement et contactez les transporteurs.', self_go: 'Aller à la vue exploitant',
  nav_today: 'Aujourd’hui', nav_new: 'Nouveau transport', nav_requests: 'Demandes', nav_bundles: 'Regroupements', nav_movers: 'Transporteurs', nav_outbox: 'Boîte d’envoi',
  locked_h: 'Ce tableau de bord est verrouillé', locked_p: 'Il contient vos adresses et ne s’ouvre donc qu’avec votre clé. Relancez « npm start » dans le dossier Bundlemove : le tableau de bord s’ouvrira avec la clé.',
  back: 'Retour', save: 'Enregistrer', saved: 'Enregistré', cancel: 'Annuler', open: 'Ouvrir', remove: 'Retirer', copy: 'Copier le texte', copied: 'Copié', edit: 'Modifier',
  first_h: 'Aucun transport pour l’instant', first_p: 'Dès que vous aurez rempli une demande, vous la trouverez ici. Vous pourrez la modifier ou la supprimer.',
  new_p: 'Vos réponses sont enregistrées au fur et à mesure. Rien n’est envoyé sans votre accord.', del: 'Supprimer', edit_move: 'Modifier ce transport',
  hello_h: 'Quelques meubles à transporter ? Partagez le fourgon.',
  hello_p: 'Indiquez ce qui doit aller où. Bundlemove cherche d’autres personnes sur le même trajet pour que vous partagiez les frais.',
  hello_own: 'Indiquez ce qui doit aller où. Vous trouvez des déménageurs près de chez vous, leur demandez un prix et comparez leurs réponses. Votre demande précise que partager le camion avec d’autres chargements vous convient.',
  today_needs: '{n} choses à faire', today_need1: 'Une chose à faire', today_quiet: 'Rien à faire pour le moment',
  needs_h: 'À faire', moves_h: 'Vos transports', events_h: 'Ce qui s’est passé',
  n_finish: '{route} : il manque {n} réponses', n_notfound: 'Pas encore de fourgon pour {route}. Décidez de la suite.', n_deadline: '{n} demandes ont besoin d’une offre dans les 7 jours', n_deadline1: 'Une demande a besoin d’une offre dans les 7 jours',
  n_bundles1: 'Un regroupement possible, {km} économisés', n_approve1: 'Un message à valider', n_mail1: 'Un message validé à envoyer', n_quotes1: 'Regroupement {id} : un devis est arrivé',
  n_finish1: '{route} : il manque une réponse', n_send: '{route} : la demande est prête à être envoyée', n_offer: 'Offre pour {route}', n_handover: '{route} : c’est confirmé. Donnez votre adresse au transporteur.',
  n_bundles: '{n} regroupements possibles, {km} économisés', n_approve: '{n} messages à valider', n_mail: '{n} messages validés à envoyer', n_quotes: 'Regroupement {id} : {n} devis à comparer',
  stat_open: 'Chargements en attente d’un fourgon', stat_saved: 'Kilomètres économisés grâce aux regroupements confirmés',
  edit_h: 'Vérifiez votre transport', from_h: 'Enlèvement', to_h: 'Livraison', area: 'Code postal ou ville', floor: 'Étage', floor_none: 'Choisissez', fl_b: 'Sous-sol', fl_0: 'Rez-de-chaussée', fl_n: 'Étage {n}', fl_6: '6e étage ou plus',
  lift: 'Ascenseur', lift_unknown: 'Je ne sais pas', lift_none: 'Pas d’ascenseur', lift_small: 'Petit, 2 à 4 personnes', lift_medium: 'Moyen, 4 à 8 personnes', lift_large: 'Grand, plus de 8 personnes',
  building: 'Bâtiment', b_none: 'Non précisé', b_front: 'Bâtiment sur rue (Vorderhaus)', b_back: 'Bâtiment sur cour (Hinterhaus)', b_side: 'Aile latérale (Seitenflügel)', b_house: 'Maison individuelle', carry: 'Mètres entre la porte et le véhicule', parking: 'Réserver une place de stationnement (Halteverbotszone)',
  when_h: 'Quand', date_from: 'Premier jour possible', date_to: 'Dernier jour possible', when_hint: 'Plus vous proposez de jours, plus vous avez de chances de partager un fourgon. 14 au maximum.', slot: 'Moment de la journée', slot_any: 'Peu importe', slot_morning: 'De 7 h à 12 h', slot_midday: 'De 12 h à 16 h', slot_evening: 'De 16 h à 21 h', stops: 'Arrêts supplémentaires',
  what_h: 'Quoi', add_item: 'Ajouter un meuble', add_ph: 'Canapé, bureau, vélo …', add_own: 'Ajouter « {q} » comme objet personnalisé', own_dims: 'Largeur × profondeur × hauteur en cm', w: 'Largeur', d: 'Profondeur', h: 'Hauteur', boxes: 'Cartons de déménagement', small: 'Petits objets de moins de 20 kg', less: 'Un de moins : {x}', more: 'Un de plus : {x}',
  special_h: 'Quelque chose de particulier ?', sp_over80: 'Objet de plus de 80 kg', sp_piano: 'Piano', sp_sbs_fridge: 'Réfrigérateur américain', sp_glass: 'Meubles en verre',
  extra_h: 'Aide souhaitée', sv_pack: 'Remplir les cartons', sv_unpack: 'Vider les cartons', sv_dismantle: 'Démonter les meubles', sv_reassemble: 'Remonter les meubles', sv_storage: 'Stockage', sv_disposal: 'Mise au rebut', note: 'Vos notes', note_hint: 'Elles restent sur cet ordinateur. Les déménageurs ne les voient pas.', region_of: 'région de {x}',
  est_large: 'Au-delà de {v}, un fourgon à vous seul est souvent préférable.', vol: '{v} sur {max} dans le fourgon',
  miss_h: 'Il manque encore', miss_from_area: 'Le lieu d’enlèvement', miss_to_area: 'La destination', miss_date: 'Les jours qui vous conviennent', miss_date_past: 'Une date qui n’est pas passée', miss_date_long: 'Une période de 14 jours au maximum', miss_date_far: 'Une date dans les douze prochains mois', miss_items: 'Ce que vous transportez', miss_from_floor: 'L’étage à l’enlèvement', miss_to_floor: 'L’étage à la livraison', miss_from_lift: 'L’ascenseur à l’enlèvement', miss_to_lift: 'L’ascenseur à la livraison',
  check_send: 'Continuer', del_move: 'Supprimer ce transport', del_sure: 'Supprimer ce transport et tout ce qui est enregistré à son sujet ? Si la demande a été envoyée, elle sera aussi retirée.', del_here: 'La demande n’a pas pu être retirée : {why} Tout supprimer quand même sur cet ordinateur ?', deleted: 'Supprimé',
  send_h: 'Voyez exactement ce qui quitte cet ordinateur', keep_h: 'Reste sur cet ordinateur', keep_p: 'Vous donnez vous-même ces informations au transporteur, une fois l’offre acceptée.', goes_h: 'Transmis à Bundlemove et aux transporteurs', goes_p: 'Un numéro aléatoire à la place de votre nom. Il ne sert qu’à ce transport et n’est lié à aucun compte.',
  p_name: 'Nom', p_email: 'E-mail', p_phone: 'Téléphone', p_from: 'Adresse d’enlèvement', p_to: 'Adresse de livraison', p_street: 'Rue et numéro', p_extra: 'Nom sur la sonnette, entrée', p_plz: 'Code postal', p_city: 'Ville', p_notyet: 'pas encore nécessaire',
  b_id: 'Numéro', b_from: 'De', b_to: 'À', b_when: 'Quand', b_what: 'Chargement', b_extra: 'Suppléments', b_vol: 'Volume',
  c_map: 'Facultatif : afficher mon transport sur la carte du site Bundlemove. Les visiteurs voient seulement les deux régions, le volume approximatif, le nombre de jours possibles et si un fourgon a été trouvé.',
  c_share: 'Bundlemove peut transmettre en mon nom les informations de droite à des entreprises de transport, seules ou avec d’autres chargements, leur demander un meilleur prix et m’envoyer leurs offres. Je peux révoquer cet accord à tout moment en supprimant le transport.', c_broker: 'Je comprends que Bundlemove ne fait que nous mettre en relation et ne promet ni prix, ni déménageur, ni résultat. Je conclus le contrat de transport avec l’entreprise, qui est responsable du transport.',
  send_hub: 'Laisser Bundlemove chercher un fourgon', send_self: 'Chercher un fourgon moi-même', sent: 'Envoyé',
  st_draft: 'Brouillon', st_open: 'Recherche en cours', st_bundled: 'Transporteurs contactés', st_offered: 'Offre reçue', st_accepted: 'Accepté par vous', st_confirmed: 'Confirmé', st_done: 'Terminé', st_planned: 'Prévu', st_asking: 'Transporteurs contactés', st_declined: 'Refusé',
  track_h: 'Où en est-on ?', ex_open: 'Nous cherchons des chargements sur le même trajet.', ex_bundled: 'Votre chargement fait partie d’un regroupement. Nous demandons un prix aux transporteurs.', ex_accepted: 'Vous avez accepté. Le transport sera confirmé dès que tout le monde aura accepté.', ex_done: 'Ce transport est terminé.', refresh: 'Voir s’il y a du nouveau', reopened: 'Quelqu’un a refusé, la recherche continue.',
  offer_h: 'Votre offre', offer_by: '{mover}, {city}, le {day}', offer_loads: '{n} chargements partagent ce fourgon. Voici votre part.', offer_solo: 'Votre chargement est seul dans ce fourgon.', insured_y: 'Selon le transporteur, le chargement est assuré', insured_n: 'Aucune information sur l’assurance. Renseignez-vous avant d’accepter.', accept: 'Accepter', decline: 'Refuser', accept_sure: 'Accepter cette offre de {eur} ? Dès que tout le monde aura accepté, le fourgon sera réservé.',
  hand_h: 'Donnez votre adresse à {mover}', hand_p: 'Le message part de votre messagerie directement vers le transporteur. Bundlemove ne le voit jamais.', hand_mail: 'Ouvrir dans ma messagerie', hand_nomail: 'Aucun e-mail connu. Appelez le {phone} ou copiez le texte.',
  rq_h: 'Toutes les demandes', rq_p: 'S’il n’y a pas d’offre 14 jours avant le transport, la personne en est informée dans son application. Les demandes les plus urgentes sont en haut.', rq_none: 'Aucune demande pour l’instant', rq_none_p: 'Elles apparaissent ici dès que quelqu’un en envoie une.', rq_nomatch: 'Aucune demande ne correspond',
  rf_all: 'Toutes', rf_soon: 'À décider sous 7 jours', rf_told: 'Aucun fourgon trouvé', rf_waiting: 'En attente', rf_offered: 'Offre envoyée', rf_confirmed: 'Confirmées', rf_past: 'Passées',
  rq_find: 'Chercher un numéro ou un lieu', rq_req: 'Demande', rq_dates: 'Dates', rq_stage: 'État', rq_notice: 'Avis des 14 jours', rq_details: 'Détails', rq_fits: 'Convient à un regroupement', rq_bundle: 'Regroupement {id}', rq_expired: 'Date dépassée', rq_waiting: 'En attente d’un fourgon',
  nt_by: 'Offre nécessaire avant le {day}', nt_left: 'encore {n} jours', nt_left1: 'encore 1 jour', nt_got: 'Informée dans l’application', nt_not: 'Pas encore jointe', nt_short: 'Reçue moins de 14 jours avant', nt_none: 'Pas nécessaire', tell: 'Informer maintenant', tell_sure: 'Informer maintenant cette personne qu’aucun fourgon n’a été trouvé ?', told_ok: 'L’application l’affichera à sa prochaine vérification',
  nf_h: 'Pas encore de fourgon', nf_p: 'Votre transport est prévu le {day}. Il n’y a toujours pas d’offre, prévoyez donc une solution. Vos possibilités :', nf_dates: 'Changer les dates et renvoyer', nf_keep: 'Continuer à chercher', nf_own: 'Réserver un fourgon pour vous seul. Demandez un prix à deux ou trois déménageurs.', nf_dates_p: 'Avec plus de jours possibles, il est plus facile de partager un fourgon.', nf_kept: 'Pas encore de fourgon. La recherche continue et toute offre s’affichera ici.', nf_sure: 'Reprendre la demande pour la modifier ? Vous pourrez la renvoyer juste après.',
  wt_p: 'S’il n’y a pas d’offre d’ici le {day}, vous l’apprendrez ici.', wt_short: 'Votre transport a lieu dans moins de 14 jours. Prévoyez une autre solution au cas où aucun fourgon ne serait trouvé.', wt_note: 'Bundlemove ne connaît ni votre e-mail ni votre numéro de téléphone. L’application doit être ouverte pour vous informer. Le plus sûr est donc un rappel dans votre agenda.', wt_cal: 'Ajouter un rappel à l’agenda', wt_push: 'Me prévenir sur cet ordinateur', wt_push_ok: 'Les notifications sont actives tant que Bundlemove est ouvert dans le navigateur', wt_push_no: 'Le navigateur bloque les notifications de cette page.',
  cal_title: 'Bundlemove : y a-t-il un fourgon pour {route} ?', cal_text: 'Lancer Bundlemove et consulter le transport {id}. S’il n’y a pas encore d’offre, changer les dates ou réserver un autre fourgon.',
  auto_h: 'Interroger les transporteurs automatiquement', auto_p: 'Dès qu’un fourgon est assez plein ou que le temps presse, la demande part par e-mail à 10 transporteurs au maximum près du trajet. Elle ne contient ni nom ni adresse. Vous recevez un e-mail à chaque fois.', auto_from: 'Envoi depuis {box}.', auto_box: 'Configurez d’abord votre messagerie. Lancez cette commande sur votre ordinateur :', auto_on: 'Activer', auto_off: 'Désactiver', auto_is: 'Activé', auto_sure: 'Désormais, les demandes partent aux transporteurs sans vous consulter avant. Activer ?', bk_full: 'Rempli à {n} %', bk_areas: 'Zones d’arrêt : {n}', bk_r_full: 'Prêt : assez plein', bk_r_date: 'Prêt : le temps presse', bk_open: 'Accepte d’autres chargements jusqu’au {day}', bk_movers: 'Déménageurs vérifiés et assurés à proximité : {n}', bk_hand: 'Ce trajet a déjà été annulé une fois. Il attend donc votre décision.', out_auto: 'Part automatiquement', ev_auto_on: 'Demandes automatiques activées', ev_auto_off: 'Demandes automatiques désactivées', ev_bucket_asked: 'Transporteurs interrogés automatiquement', e_no_mailbox: 'Configurez d’abord votre messagerie.',
  b_p: 'Pour cela, connectez d’abord Gmail, Microsoft 365 ou une autre messagerie. Dans Claude : Paramètres, Connecteurs. Dites ensuite : « Ma messagerie est connectée ».', b_ok_h: 'Votre messagerie est connectée : {box}', b_ok_p: 'Dites à Claude : « Demande un devis à des transporteurs ». Vous voyez le message une fois et dites oui. Claude l’envoie alors à {n} transporteurs au maximum près de chez vous.', b_yes: 'Vous avez dit oui. Claude peut maintenant l’envoyer.', box_gmail: 'Gmail', box_microsoft: 'Microsoft 365', box_other: 'autre fournisseur', s_h: 'Transporteurs interrogés : {n}. Réponses : {k}.', s_p: 'Les offres apparaissent ici avec le transporteur, le prix et le jour. Dites à Claude : « Des réponses des transporteurs ? »', s_old: 'Vous avez modifié votre transport depuis. Les transporteurs connaissent l’ancienne version. Demandez à Claude d’envoyer la nouvelle.', s_hand: 'Les contacter moi-même', r_h: 'Qui a reçu ma demande', r_none: 'Personne pour l’instant.', n_sent: '{route} : {n} transporteurs interrogés, {k} ont répondu.', n_sent1: '{route} : un transporteur interrogé, réponses : {k}.', n_offers: '{route} : {n} offres au choix.', n_offers1: '{route} : une offre est arrivée.', ev_own_yes: 'Demande autorisée',
  bundles_h: 'Chargements qui peuvent partager un fourgon', bundles_p: 'Mêmes jours, assez de place et un trajet nettement plus court que si chaque chargement partait seul.', sug_h: 'Fourgons en cours de remplissage', sug_none: 'Aucun chargement compatible pour le moment. Les nouvelles suggestions s’afficheront ici toutes seules.', loads: '{n} chargements', load1: '1 chargement', saves: '{a} au lieu de {b}', make: 'Regrouper', running_h: 'En cours', open_h: 'En attente d’un fourgon', alone: 'Demander un devis pour celui-ci seul', bundle_n: 'Regroupement {id}',
  route_h: 'Trajet', load: 'Charger {x}', unload: 'Décharger {x}', in_van: 'Dans le fourgon', dissolve: 'Annuler le regroupement', dissolve_sure: 'Annuler ce regroupement ? Ses chargements seront remis en attente.',
  ask_h: 'Contacter les transporteurs', ask_p: 'Un brouillon est créé pour chacun dans la boîte d’envoi. Rien ne part sans votre validation.', ask_btn: 'Rédiger les demandes', ask_none: 'Pas encore de transporteur près de ce trajet.', ask_find: 'Chercher des transporteurs', asked: 'contacté', written: '{n} brouillons dans la boîte d’envoi', away: 'à {n}',
  quotes_h: 'Devis', quote_add: 'Saisir un devis', q_mover: 'Transporteur', q_total: 'Prix total ({cur})', q_day: 'Jour', q_ins: 'Le chargement est assuré', q_note: 'Remarque', q_split: 'Répartition par chargement', choose: 'Proposer ce devis', choose_sure: 'Proposer à chacun sa part de {eur} ?', chosen: 'choisi', mark_done: 'Le transport est terminé', ans_h: 'Réponses',
  movers_h: 'Transporteurs', movers_p: 'Cherchez gratuitement dans OpenStreetMap ou ajoutez ceux que vous connaissez. Vérifiez vous-même l’autorisation et l’assurance avant de cocher les cases.', find_near: 'Chercher des entreprises de déménagement près de', find: 'Chercher', found: '{n} nouveaux transporteurs ajoutés', m_add: 'Ajouter un transporteur', m_name: 'Entreprise', m_cap: 'Volume du fourgon en m³', m_lic: 'Autorisation vérifiée', m_ins: 'Assurance vérifiée', m_no: 'Ne pas contacter', m_web: 'Site web', osm: 'Données cartographiques © contributeurs OpenStreetMap', movers_none: 'Aucun transporteur pour l’instant',
  outbox_h: 'Boîte d’envoi', outbox_p: 'Relisez, validez, puis envoyez depuis votre propre messagerie.', outbox_none: 'Rien en attente', ms_draft: 'En attente de votre validation', ms_approved: 'Validé, pas encore envoyé', ms_sent: 'Envoyé', ms_rejected: 'Écarté', approve: 'Valider', reject: 'Écarter', mail_open: 'Ouvrir dans la messagerie', mark_sent: 'Je l’ai envoyé', no_mail: 'Pas d’e-mail. Essayez {x}', subject: 'Objet', text: 'Texte',
  a_self: 'Contacter moi-même les transporteurs',
  pr_h: 'Prix des déménageurs', pr_none: 'Aucun pour l’instant. Un prix n’apparaît ici que lorsqu’un déménageur l’a indiqué.', re_h: 'Où les déménageurs doivent-ils répondre ?', re_p: 'Les déménageurs envoient leurs prix par e-mail. Votre adresse figure dans la demande. Elle est enregistrée chiffrée sur cet ordinateur, et seuls les déménageurs à qui vous écrivez la voient.', re_f: 'Votre adresse e-mail', re_ok: 'Figure dans la demande', re_need: 'Indiquez d’abord votre adresse e-mail, pour que les déménageurs sachent où répondre.', re_auto: 'Si Claude envoie la demande, les réponses arrivent dans la messagerie que vous avez connectée à Claude.', a_notyet: 'Trouvés dans OpenStreetMap ou ajoutés par vous. Personne dans cette liste n’a encore été contacté, et personne n’a indiqué de prix.',
  w_self_h: 'L’envoyer vous-même', w_self_p: 'Cherchez des déménageurs, cochez ceux qui vous plaisent et envoyez la demande depuis votre propre messagerie. Rien d’autre n’est nécessaire.', w_auto_h: 'Laisser Claude s’en charger', w_auto_p: 'Claude cherche et vérifie les déménageurs, envoie votre demande, rassemble les réponses et compare les prix. C’est vous qui choisissez l’offre.', w_sent_h: 'Avez-vous envoyé l’e-mail ?', w_sent_p: 'Cliquez d’abord sur Envoyer dans votre messagerie. Si aucune fenêtre ne s’est ouverte, copiez le texte ci-dessous et envoyez-le vous-même. Les déménageurs ne comptent comme contactés qu’après votre oui ici.', w_sent_y: 'Oui, envoyé', w_sent_n: 'Pas envoyé',
  a_h: 'Demander un prix aux transporteurs',
  a_p: 'Trouvez des entreprises de déménagement près de chez vous et envoyez-leur votre demande. Elle part de votre propre messagerie et les réponses vous reviennent.',
  a_p2: 'Votre demande part de votre propre messagerie et les réponses vous reviennent.', a_find: 'Chercher des entreprises de déménagement près de {x}',
  a_osm: 'Seules les villes sont transmises à OpenStreetMap, rien d’autre sur votre déménagement.',
  a_none: 'OpenStreetMap ne connaît aucune entreprise de déménagement à moins de 100 km. Si vous en connaissez une, ajoutez-la ci-dessous.',
  a_near: 'Près de {town}',
  a_km: 'À {km} de {town}',
  a_more: '{n} de plus',
  a_mail: 'Écrire un e-mail à {n} transporteurs',
  a_mail1: 'Écrire un e-mail à un transporteur',
  a_bcc: 'Jusqu’à {n} à la fois. Les transporteurs ne se voient pas entre eux.',
    a_pasted: 'Le texte est copié. Collez-le dans l’e-mail.',
  a_text: 'Ce que lisent les transporteurs',
  a_lang: 'Langue de la demande',
  a_mark: 'Je les ai contactés',
  a_quotes: 'Prix reçus',
  a_asked: 'Contactés, pas encore de réponse',
  a_price: 'Saisir leur prix',
  a_no: 'Pas d’offre',
  a_nos: 'Pas d’offre : {n}',
  a_undo: 'Finalement pas envoyé',
  a_back: 'Ils ont finalement répondu',
  a_book: 'Choisir ce transporteur',
  a_sure: 'Choisir {name} pour {eur} ? Rien n’est encore envoyé. À la page suivante, vous leur donnez votre adresse.',
  a_check: 'N’importe qui peut ajouter une entreprise à OpenStreetMap. Regardez la licence et les avis avant de choisir. Ce qu’une entreprise dit d’elle-même, par exemple sur son assurance, relève de sa responsabilité.',
  a_ex: 'Vous avez choisi ce transporteur. Envoyez-lui votre adresse et confirmez le jour.',
  a_unbook: 'Annuler ce choix',
  a_unsure: 'Annuler votre choix ? Personne n’est prévenu automatiquement. Si le transporteur est déjà au courant, prévenez-le vous-même.',
  n_replies: '{route} : {n} transporteurs contactés. Saisissez leurs prix ici.',
  n_replies1: '{route} : un transporteur contacté. Saisissez son prix ici.',
  ev_own_found: 'Recherche de transporteurs',
  ev_own_asked: 'Transporteurs contactés',
  ev_own_booked: 'Transporteur choisi',
  e_need_contact: 'Indiquez une entreprise et un e-mail, un téléphone ou un site web.',
  e_bad_own_quote: 'Indiquez un prix et un jour à partir d’aujourd’hui.',
  ev_move_created: 'Transport créé', ev_move_updated: 'Transport complété par votre agent', ev_move_reopened: 'Demande reprise', ev_notice_given: 'Personne informée : pas encore de fourgon', ev_move_deleted: 'Transport supprimé', ev_sent_hub: 'Demande envoyée à Bundlemove', ev_sent_self: 'Recherche lancée', ev_brief_received: 'Chargement reçu', ev_bundle_created: 'Regroupement créé', ev_bundle_dissolved: 'Regroupement annulé', ev_movers_found: 'Recherche de transporteurs effectuée', ev_requests_written: 'Demandes rédigées', ev_message_approved: 'Message validé', ev_message_sent: 'Message envoyé', ev_message_rejected: 'Message écarté', ev_message_draft: 'Validation retirée', ev_quote_added: 'Devis saisi', ev_offers_made: 'Parts proposées', ev_offer_accepted: 'Offre acceptée', ev_offer_declined: 'Offre refusée', ev_bundle_confirmed: 'Fourgon confirmé', ev_bundle_done: 'Transport terminé',
  area_unknown: 'Nous ne reconnaissons pas « {q} ». Vérifiez le pays ou indiquez la grande ville la plus proche.', hits: '{n} suggestions. Choisissez avec les touches fléchées.', print: 'Imprimer', copy_move: 'Reprendre pour un nouveau transport', copied_move: 'Repris. Choisissez de nouvelles dates.', decline_sure: 'Refuser cette offre ? La recherche recommence, aussi pour les personnes qui partagent ce fourgon avec vous.',
  n_service_down: "Le service est injoignable pour le moment. Vous ne voyez que vos propres transports.", n_past: '{route} : les dates sont passées, aucun fourgon n’a été trouvé', past_h: 'Les dates sont passées', past_p: 'Aucun fourgon n’a été trouvé à temps. Vous pouvez choisir de nouvelles dates et renvoyer la demande, ou la supprimer.', hand_miss: 'Il manque encore pour le message au transporteur :', hand_contact: 'Pour joindre le transporteur : {x}', hand_done: 'Vous avez donné votre adresse au transporteur.',
  data_h: 'Vos données', data_p: 'Enregistrez tous vos transports dans un fichier, comme sauvegarde ou pour un autre ordinateur. Il contient votre nom et vos adresses et n’est pas chiffré : conservez-le en lieu sûr.', data_p0: 'Vous avez un fichier avec vos transports, par exemple d’un autre ordinateur ? Vous pouvez le charger ici.', data_save: 'Enregistrer dans un fichier', data_load: 'Charger un fichier', data_del: 'Tout supprimer', data_sure: 'Supprimer tous vos transports avec tous les noms, adresses et réponses ? Les demandes envoyées seront retirées. Cette action est définitive.', data_in: 'Transports chargés : {n}', data_hub: 'Des transports de ce fichier se trouvent auprès de ce service :\n{hub}\n\nLes y avez-vous envoyés vous-même ? Avec OK, cette application y demande des nouvelles. Avec Annuler, ils reviennent comme brouillons.', data_same: 'Rien de nouveau. Tous les transports de ce fichier sont déjà ici.',
  rq_csv: 'Enregistrer cette liste en tableau', m_find: 'Chercher une entreprise ou un lieu', m_del_sure: 'Retirer {name} ? Les messages et devis de ce transporteur seront aussi supprimés.',
  e_mover_busy: 'Ce transporteur a une offre en cours ou un transport confirmé. Terminez-le d’abord.', e_bad_file: 'Ce fichier n’a pas été enregistré par Bundlemove.', e_offline: 'Bundlemove ne fonctionne plus et rien n’est enregistré. Laissez cette page ouverte, relancez Bundlemove avec « npm start » et refaites la dernière étape.',
  e_generic: 'Cela n’a pas fonctionné. Veuillez réessayer.', e_consent: 'Cochez d’abord les deux cases.', e_incomplete: 'Il manque encore des réponses.', e_hub_unreachable: 'Le service Bundlemove est injoignable. Rien n’a été modifié.', e_hub_not_found: 'Le service Bundlemove ne connaît pas cette demande.', e_bad_hub: 'L’adresse doit commencer par https://', e_brief_taken: 'L’un de ces chargements fait déjà partie d’un autre regroupement.', e_cannot_share: 'Ces chargements ne tiennent pas dans un même fourgon aux mêmes jours.', e_already_confirmed: 'C’est déjà confirmé. Voyez directement avec le transporteur.', e_bad_mover: 'Indiquez une entreprise et une ville, ou un code postal allemand.', e_bad_email: 'Vérifiez l’adresse e-mail.', e_bad_area: 'Choisissez un pays et indiquez une ville, ou un code postal allemand.', e_bad_quote: 'Choisissez un transporteur et indiquez un prix.', e_quote_day: 'Le jour doit convenir à tous les chargements.', e_osm_unreachable: 'OpenStreetMap ne répond pas. Réessayez dans une minute.', e_wrong_step: 'Ce n’est plus possible à ce stade.', e_no_offer: 'Cette offre n’est plus disponible.', e_slow_down: 'Trop de requêtes. Patientez une minute.', e_not_found: 'Cet élément n’existe plus.',
  country: 'Pays',
  town: 'Ville ou commune',
  fl_us: '1er étage (niveau de la rue)',
  fl_us6: '7e étage ou plus',
  no_road: 'Aucun fourgon ne peut relier ces deux lieux. Un tel déménagement se fait par bateau ou par avion, ce que Bundlemove n’organise pas.',
  miss_no_road: 'Deux lieux qu’un fourgon peut relier',

  customs: 'Ce transport franchit une frontière douanière. Les effets personnels entrent souvent sans droits, mais il faut des documents. Renseignez-vous auprès de la douane du pays où vous emménagez.',
  b_customs: 'Douane',
  b_customs_y: 'franchit une frontière douanière',
  src_places: 'Communes : GeoNames, CC BY 4.0.',
  sv_paint: 'Peinture',
  sv_clean: 'Nettoyer l’ancien logement',
  sv_kitchen: 'Démonter et poser la cuisine',
  permit_h: 'Consulter des déménageurs en mon nom',
  permit_p: 'J’autorise Bundlemove et mon assistant à demander des devis en mon nom pour chaque déménagement que je complète ici : à {n} déménageurs au plus par déménagement, à d’autres à la place de ceux qui refusent, et à chacun une fois un meilleur prix. Les déménageurs reçoivent la ville, en Allemagne avec son code postal, les étages, les jours, les objets, le volume et mon adresse e-mail, pour pouvoir répondre. Ils ne reçoivent ni mon nom, ni ma rue, ni mon numéro de téléphone.',
  permit_p2: 'Je décide moi-même de chaque offre. Ce qu’un déménageur dit de lui-même, par exemple qu’il est assuré, relève de sa responsabilité, et une entreprise réelle est crue sur parole. Personne ne me promet un prix, un déménageur ou un bon résultat, et j’accepte le résultat tel qu’il est. Je peux retirer cette autorisation ici à tout moment.',
  permit_on: 'J’autorise',
  permit_off: 'Retirer l’autorisation',
  permit_is: 'Autorisé depuis le {day}',
  chk_ok: 'Vérifié',
  chk_unclear: 'Pas entièrement confirmé',
  chk_warning: 'Attention',
  chk_none: 'Pas encore vérifié',
  chk_note: 'C’est ce que disaient des pages publiques ce jour-là. Un transporteur peut malgré tout être malhonnête ou ne pas tenir parole.',
  chk_on: 'Consulté le {day}',
  chk_company: 'Entreprise réelle',
  chk_licence: 'Licence',
  chk_insurance: 'Assure le chargement',
  v_yes: 'oui',
  v_no: 'non',
  v_not_found: 'non trouvé',
  f_broker: 'transmet les demandes et ne transporte pas',
  f_no_company: 'pas de nom d’entreprise ou d’adresse',
  f_closed: 'fermée',
  f_deposit: 'demande de l’argent avant le trajet',
  f_name_differs: 'le nom ne correspond pas au registre',
  f_bad_reports: 'plusieurs plaintes graves',
  stars: '{s} étoiles sur 5, {n} avis ({x})',
  also: 'Propose aussi : {x}',



























  talked: 'meilleur prix demandé',
  words_h: 'Un message d’un déménageur',
  words_p: 'Voici un court résumé. Bundlemove ne fait que le transmettre, sans l’avoir vérifié. Pour répondre, modifiez votre demande et renvoyez-la. Ne payez jamais avant le trajet.',













































  stop_h: 'Tout arrêter',
  stop_p: 'Un clic, et plus rien ne part pour vous : ni demandes aux transporteurs, ni négociation de prix, ni recherche de réponses, ni trajet partagé. Les demandes auprès d’un service sont retirées et votre autorisation prend fin.',
  stop_do: 'Tout arrêter maintenant',
  stopped_h: 'Tout est arrêté',
  stopped_p: 'Depuis le {day}, plus rien ne part pour vous, et votre assistant ne peut plus interroger de transporteurs, négocier ni chercher des réponses.',
  stopped_sent: 'Ce qui est déjà envoyé ne peut pas être rappelé. Transporteurs ayant une demande : {n}. Vous les trouvez plus bas, sous « Vos données ». Écrivez-leur si vous ne souhaitez plus de réponse.',
  stopped_none: 'Aucun transporteur n’a reçu de demande depuis votre messagerie.',
  stopped_left: 'Pas encore retiré : {x}. Le service n’a pas répondu, ou le transport est déjà convenu. L’application réessaie toutes les heures tant qu’elle tourne.',
  stop_again: 'Réactiver',
  stop_again_p: 'Votre ancienne autorisation reste terminée. Avant tout nouvel envoi, on vous redemandera.',
  e_stopped: 'Vous avez tout arrêté. Réactivez d’abord sur la page Aujourd’hui.',
  ev_all_stopped: 'Tout arrêté',
  ev_all_started: 'Réactivé',
  nf_self_sure: 'Reprendre la demande et interroger vous-même les transporteurs ? Rien ne reste auprès du service.',
  nf_ask_p: 'Votre propre assistant peut demander aux transporteurs un trajet rien que pour vous, depuis votre messagerie.',
  send_full: 'Votre chargement remplit un fourgon à lui seul, vous n’avez donc pas besoin de partager. Interrogez directement les transporteurs avec votre propre assistant. Rien ne va alors à un service.',
  goes_own: 'Les noms que vous avez saisis pour vos propres affaires sont remplacés par « autre meuble ». Les transporteurs voient la taille.',
  own_thing: 'autre meuble',
  ev_mandate_on: 'Vous avez autorisé les demandes',
  ev_mandate_off: 'Autorisation retirée',
  ev_own_checked: 'Un déménageur a été vérifié',
  ev_own_haggled: 'Meilleur prix demandé',

  ev_message_sent: 'Demandes envoyées',







  e_bad_rating: 'Une note demande 1 à 5 étoiles, le nombre d’avis et la source.',
};
export const ITEMS = {
  sofa3: 'Canapé (3 places)', sofa2: 'Canapé (2 places)', armchair: 'Fauteuil', coffee_table: 'Table basse', tv: 'Téléviseur (jusqu’à 55 pouces)', tv_stand: 'Meuble TV', bookcase: 'Bibliothèque', floor_lamp: 'Lampadaire', rug: 'Tapis (moyen)', sound: 'Chaîne hi-fi',
  dining_table: 'Table de salle à manger', dining_chair: 'Chaise de salle à manger', bed: 'Cadre de lit', mattress: 'Matelas', bedside: 'Table de chevet', wardrobe_l: 'Armoire (grande)', wardrobe_s: 'Armoire (petite)', drawers: 'Commode', vanity: 'Coiffeuse', mirror: 'Miroir (grand)',
  desk: 'Bureau (table)', office_chair: 'Chaise de bureau', computer: 'Ordinateur / écran', printer: 'Imprimante', filing: 'Armoire à dossiers', kitchen_table: 'Table de cuisine (petite)', fridge: 'Réfrigérateur', freezer: 'Congélateur', dishwasher: 'Lave-vaisselle', microwave: 'Micro-ondes', coffee_machine: 'Machine à café', oven: 'Four / cuisinière',
  washer: 'Lave-linge', dryer: 'Sèche-linge', vacuum: 'Aspirateur', ironing: 'Planche à repasser', shoe_rack: 'Étagère à chaussures', suitcase: 'Grande valise', bags: 'Bagages / sacs', artwork: 'Tableaux / cadres', plant: 'Plante (moyenne)',
  bicycle: 'Vélo', garden_tools: 'Outils de jardin', mower: 'Tondeuse à gazon', bbq: 'Barbecue', garden_table: 'Table de jardin', garden_chair: 'Chaise de jardin', treadmill: 'Tapis de course', weights: 'Poids / haltères', cot: 'Lit bébé', stroller: 'Poussette', toys: 'Jouets (caisse)', pet_cage: 'Cage pour animaux', guitar: 'Guitare', piano: 'Piano',
};
export const ROOMS = { living: 'Salon', dining: 'Salle à manger', bedroom: 'Chambre', office: 'Bureau', kitchen: 'Cuisine', laundry: 'Buanderie', personal: 'Effets personnels', decor: 'Décoration', outdoor: 'Extérieur', sport: 'Sport', kids: 'Bébé et enfants', pets: 'Animaux', music: 'Musique' };
