// Hand-drawn 16-unit cartridge stamps
const shapes:Record<string,string>={
 wing:"M1 1h3v2h3v2h3v2h2V4h3v5h-3v2h-2v2H7v2H4v-3H2v-3H0V6h3V4H1z",
 servant:"M7 0h2v2h2v2H9v2l6 5v5h-5v-4H6v4H1v-5l6-5V4H5V2h2z",
 eco:'M6 1h4v1h2v2h2v2h-4V4H6v2H3V4h1V2h2zM2 7h4v4H5v1h3v3H3v-2H1V9H0V8h2zM11 8h3v2h2v3h-2v2H9v-3h3v-1h-1z',
 ink:'M12 0h3v3h-2v2h-2v2H9v2H7V7h-1V5h2V3h2V2h2zM5 7l4 4v2H7v1H4v1H0l2-3V9h2V7zM10 14h6v2h-6z',
 note:'M5 3h4V2h4V1h2v11h-1v1h-4v-1H9V9h1V8h3V5H9v1H7v8H6v1H2v-1H1v-3h1v-1h3z',
 land:'M0 14v-3h2V8h2V5h2V3h2v2h2v3h2V6h1V4h1v3h1v3h1v4zM4 9h2V8h1V7h1v1h1v1h1v2H8v-1H6v1H4z',
 thread:'M0 2h3v1h2v2h2v2h2V5h2V3h2V2h3v6h-2v1h-2v1h2v4h-4v-2H9v2H7v-2H6v2H2v-4h2V9H2V8H0zM2 4v2h2V4zM12 4v2h2V4z',
 river:'M7 0h3v1H8v2H7v4h2v2h4V8h2v2h-2v2H6v-1H4V9H3V5h1V3h1V1h2zM1 13h6v1H1zM9 14h6v1H9zM5 15h6v1H5z',
 star:'M7 0h2v2h1v3h6v2h-2v2h-2v3h1v3h-2v-1H9v-1H7v1H5v1H3v-3h1V9H2V7H0V5h6V2h1z'
}
export function stamp(id:string){return '<svg aria-hidden="true" viewBox="0 0 16 16"><path fill-rule="evenodd" fill="currentColor" d="'+shapes[id]+'"/></svg>'}
