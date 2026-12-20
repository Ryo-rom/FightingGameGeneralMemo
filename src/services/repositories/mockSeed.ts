export const INSERT_MOCK = `
    INSERT INTO character(cName) VALUES ('Taro'), ('Jiro'), ('Saburo'), ('Shiro'), ('Goro'), ('Rokuro'), ('ABCDEFGHIJKLMNOPQRSTUVWXYZ'), ('あいうえおかきくけこさしすせそたちつてと');
    INSERT INTO combo(combo, chid) VALUES ('P_123K_456P', 1), ('PPP_KKK_PPP', 1), ('KK_PP_KP', 1), ('PPPPP_KKKKK_P_P_P_K_K_K_P', 1), ('K_KK_KKK_KKKK', 2), ('P_PP_PPP_PPPP', 2), ('K_P_KK_PP_KK_PPP', 3);
    INSERT INTO tag(tName, type) VALUES ('ゲージ', 1),('SP',1),('BOOL',0),('damage',1);
    INSERT INTO comboSet(coid,tid,value) VALUES (1,1,0),(1,2,0),(1,3,1),(1,4,4500),(2,4,1000);`;
