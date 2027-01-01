// Lets an agent read a mailbox and nothing more. mover-reader and van-reader run this before every tool of a connector:
// a mail can try to talk an agent into sending something, so the agent must not be able to. Exit code 2 stops the call.
let text = ''; for await (const part of process.stdin) text += part;
const words = (name) => name.replace(/([a-z])([A-Z])/g, '$1_$2').toLowerCase().split(/[^a-z]+/);
const READS = ['read', 'get', 'list', 'search', 'find', 'show', 'fetch', 'query', 'current', 'text', 'view'];
const DOES = ['send', 'reply', 'respond', 'answer', 'forward', 'draft', 'drafts', 'compose', 'create', 'write', 'insert', 'add', 'update', 'modify', 'patch', 'set', 'edit', 'delete', 'remove', 'trash', 'untrash', 'archive', 'move', 'copy', 'mark', 'unmark', 'flag', 'flags', 'label', 'unlabel', 'apply', 'upload', 'download', 'attachment', 'attachments', 'share', 'run', 'execute', 'batch', 'post', 'put'];
export const allowed = (tool) => { if (tool.startsWith('mcp__bundlemove__')) return true; const w = words(tool.split('__').pop()); return w.some((x) => READS.includes(x)) && !w.some((x) => DOES.includes(x)); };
let tool = ''; try { tool = String(JSON.parse(text).tool_name || ''); } catch { /* not readable: stop it */ }
if (!allowed(tool)) { console.error(`This agent only reads. ${tool || 'The tool'} is not for reading mail, so it was stopped. Put what you wanted to do into your report.`); process.exitCode = 2; }
