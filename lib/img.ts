/** 그림 주소에 판 번호를 붙입니다. 그림이 하나라도 바뀌면 번호가 달라져, 브라우저가 저장해 둔 예전 그림을 쓰지 않습니다. (번호: next.config.ts) */
export const img = (src: string) => (/^\/(ui|sprites)\//.test(src) ? `${src}?v=${process.env.IMG_V}` : src);
