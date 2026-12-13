export type Song={id:string;title:string;channel:string;thumbnail?:string;source:'youtube'|'local'};
export type Entry=Song&{key:string;singer:string};
export type Session={current:Entry|null;queue:Entry[];history:Entry[]};
export type Playlist={id:string;name:string;songs:Song[]};
export type Settings={volume:number;autoplay:boolean;repeat:boolean};
