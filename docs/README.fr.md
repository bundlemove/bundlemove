<div align="center">

<img src="../web/logo.svg" width="96" alt="">

# Bundlemove : l’appli de déménagement groupé, dans tous les pays

**Seulement quelques meubles ? Partagez le fourgon et les frais.**

[![Bundlemove MCP server](https://mcprush.com/badge/bundlemove-mcp/card.svg)](https://mcprush.com/to/bundlemove-mcp?ref=badge)

[English](../README.md) · [Deutsch](../README.de.md) · [العربية](README.ar.md) · [Español](README.es.md)

</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/check-fr-dark.png">
  <img src="images/check-fr-light.png" alt="Le formulaire avec l’enlèvement, la livraison, les dates et les meubles">
</picture>

Bundlemove est une application gratuite pour transporter quelques meubles dans tous les pays, ou d’un pays à l’autre si un fourgon peut y aller. C’est un **déménagement groupé**, aussi appelé groupage : vos affaires voyagent dans un fourgon qui va déjà dans votre direction, et vous ne payez que votre part. L’application fonctionne sur votre propre ordinateur, en français, allemand, anglais, arabe et espagnol. Elle n’a pas besoin d’intelligence artificielle, mais vous pouvez aussi l’utiliser depuis Claude, Cursor ou Codex.

> [!NOTE]
> Vous pouvez déjà utiliser Bundlemove pour un vrai déménagement : l’application trouve des entreprises près de chez vous et rédige votre demande, et vous l’envoyez depuis votre propre messagerie. Réunir votre chargement avec d’autres n’est pas encore possible.

## Comment ça marche

1. **Remplissez le formulaire.** Indiquez l’enlèvement, la livraison, les jours et les meubles. Vous voyez la place nécessaire et un prix indicatif.
2. **Vérifiez ce qui est partagé.** Votre nom, votre téléphone et votre adresse restent chiffrés sur votre ordinateur. Les transporteurs voient un numéro aléatoire, la ville (en Allemagne avec le code postal), les étages, les dates et la liste des affaires.
3. **Contactez des transporteurs proches.** L’application les cherche dans OpenStreetMap et prépare le message. Vous notez les prix reçus et vous choisissez. Dans certains pays, peu d’entreprises y figurent, voire aucune, mais vous pouvez toujours en ajouter une.
4. **Avec un service, acceptez votre part ou refusez.** Le transporteur donne un prix pour tout le fourgon, et chaque chargement paie sa part. Vous n’envoyez votre adresse que lorsque tout le monde a accepté.

S’il n’y a aucune offre 14 jours avant la date prévue, l’application vous prévient. Pour cela, elle doit être ouverte.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/privacy-fr-dark.png">
  <img src="images/privacy-fr-light.png" alt="Deux colonnes : ce qui reste sur cet ordinateur et ce que reçoivent Bundlemove et les transporteurs">
</picture>

## L’essayer

Il vous faut [Node.js](https://nodejs.org) 22.13 ou une version plus récente. Si Git est installé, une ligne suffit :

```bash
npx github:bundlemove/bundlemove demo
```

Ou téléchargez le projet complet. Les commandes sont les mêmes sous Windows, macOS et Linux.

```bash
git clone --depth 1 https://github.com/bundlemove/bundlemove.git
cd bundlemove
npm run demo
```

La démo s’ouvre dans le navigateur, et rien de ce que vous y saisissez ne quitte votre ordinateur. Vous pouvez changer de langue en haut de la page. Pour votre propre transport, lancez `npm start`.

## L’autorisation de consulter des déménageurs

Bundlemove écrit aux déménageurs en votre nom. Si vous l’utilisez pour en chercher un, vous donnez pour cela une [autorisation](../TERMS.md), d’un clic ou d’un oui : il peut choisir des déménageurs, leur envoyer votre demande et demander un meilleur prix. Vous décidez de chaque offre. Personne ne promet un résultat, et vous l’acceptez tel qu’il est. Vous pouvez retirer l’autorisation à tout moment.

## Bon à savoir

- Un fourgon doit pouvoir rouler du lieu d’enlèvement au lieu de livraison. Les ferrys comptent.
- Les prix sont des estimations en monnaie locale selon le volume et la distance, pas des offres. Hors d’Allemagne, c’est un calcul approximatif avec les chiffres de la Banque mondiale. Un [tableau de 215 pays et territoires](https://bundlemove.com/fr/pays/) est en ligne.
- L’application est prévue pour des chargements jusqu’à environ 15 m³.
- Bundlemove met en relation des particuliers et des transporteurs. Ce n’est pas une entreprise de déménagement : vous passez le contrat avec le transporteur.
- Les messages aux transporteurs sont rédigés dans la langue du pays si elle fait partie des cinq de l’appli, sinon en anglais.

## En savoir plus

En anglais : [README complet](../README.md), [confidentialité](privacy.md), [aide](troubleshooting.md) et [comment contribuer](../CONTRIBUTING.md). Une phrase en français sonne faux ? [Dites-le-nous](https://github.com/bundlemove/bundlemove/issues/new?template=data.yml).

Licence : [PolyForm Noncommercial 1.0.0](../LICENSE). Le code source est consultable et l’usage non commercial est gratuit. L’usage commercial n’est pas autorisé.
