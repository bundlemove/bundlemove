---
name: bundlemove
description: Helps someone plan a small furniture transport in any country or across a border (a few boxes, a shared van, part load, backloading, groupage, mudanza compartida, Beiladung) with the bundlemove MCP tools. Use it when a person wants to move furniture or boxes between two places a van can reach, or asks what that would cost. Not for moves by sea or air.
---

# Plan a move with Bundlemove

Needs the `bundlemove` MCP server. If its tools are missing, run `npm run connect` in the Bundlemove folder and show the person the lines for their agent.

1. Call `start_move` with the person's words as they said them. It understands German and English. For any other language, translate the message into English first, name the country of each town and leave out names, streets, phone numbers and emails.
2. Compare the result with what was said. Correct or add details with `update_move`. `items` replaces the whole list, so send all of them.
3. Ask what `still_to_ask` lists, one or two questions at a time, in the person's language.
4. Give the estimate as a range in the currency it comes in and call it an estimate, never a price or an offer. If `note` says it is a rough calculation, say that too.
5. When nothing is open, give the person the dashboard link. Only they can send a request or accept an offer. If the dashboard isn't running, start `npm start` in the background.

There is no public service yet. Unless the person has set one up with `npm run service`, say that they can see the estimate but not send the request.

## Filling in details

- A place is a German postal code, or a town with its country: "Lyon, France", "Springfield, IL, USA". If the tool found another town of the same name, correct it.
- If the result says that the move crosses a customs border, tell the person that papers are needed.
- Only enter what was said. A wrong floor costs more than a question.
- Floors: Erdgeschoss, EG, Parterre and ground floor are 0. "2. OG" and "second floor" are 2. A basement is -1.
- `lift`: "none" only if they said there isn't one. small fits 2 to 4 people, medium 4 to 8, large more than 8.
- `building`: Vorderhaus is front, Hinterhaus is back, Seitenflügel is side, a detached house is house.
- `boxes` counts moving boxes. `small` counts loose things under 20 kg that are not in the item list.
- Use an item `id` when one fits. Otherwise give a `name`, with `w`, `d` and `h` in centimetres if they were said.
- "Between the 15th and 18th" sets both dates. One day sets both to that day. The window can be 14 days at most.
- `note` is for what a mover has to know and no other field covers.

Never ask for a name, phone number, email or street, and never put them in `note`. The person enters them in the dashboard on their own computer.
