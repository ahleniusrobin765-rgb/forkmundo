/** City codes as on a plane ticket, for the tickets on the weekly meal plan. A country without one shows its name only. */
const CODES = `
italy ROM|france PAR|spain MAD|portugal LIS|greece ATH|united-kingdom LON|ireland DUB|germany BER|austria VIE|switzerland ZRH
belgium BRU|netherlands AMS|sweden STO|norway OSL|denmark CPH|finland HEL|iceland KEF|poland WAW|czechia PRG|hungary BUD
romania BUH|bulgaria SOF|croatia ZAG|serbia BEG|ukraine IEV|russia MOW|georgia TBS|armenia EVN|azerbaijan GYD|slovakia BTS
slovenia LJU|bosnia-and-herzegovina SJJ|albania TIA|north-macedonia SKP|lithuania VNO|latvia RIX|estonia TLL|belarus MSQ
moldova RMO|malta MLA|cyprus LCA|turkey IST|lebanon BEY|syria DAM|israel TLV|jordan AMM|iran THR|iraq BGW|saudi-arabia RUH
united-arab-emirates DXB|yemen SAH|egypt CAI|morocco RAK|tunisia TUN|algeria ALG|libya TIP|ethiopia ADD|eritrea ASM
somalia MGQ|nigeria LOS|ghana ACC|senegal DKR|ivory-coast ABJ|mali BKO|cameroon DLA|kenya NBO|tanzania DAR|uganda EBB
mozambique MPM|angola LAD|madagascar TNR|south-africa CPT|india DEL|pakistan KHI|bangladesh DAC|sri-lanka CMB|nepal KTM
china BJS|taiwan TPE|japan TYO|south-korea SEL|thailand BKK|vietnam HAN|cambodia PNH|laos VTE|myanmar RGN|indonesia JKT
malaysia KUL|singapore SIN|philippines MNL|uzbekistan TAS|afghanistan KBL|kazakhstan ALA|mongolia UBN|united-states NYC
canada YMQ|mexico MEX|cuba HAV|jamaica KIN|puerto-rico SJU|dominican-republic SDQ|haiti PAP|trinidad-and-tobago POS
barbados BGI|guatemala GUA|el-salvador SAL|honduras TGU|nicaragua MGA|costa-rica SJO|panama PTY|colombia BOG|venezuela CCS
ecuador UIO|peru LIM|bolivia LPB|paraguay ASU|brazil RIO|chile SCL|argentina BUE|uruguay MVD|australia SYD|new-zealand AKL
fiji NAN`;

const codes = new Map(
  CODES.trim()
    .split(/[|\n]/)
    .map((row) => row.split(" ") as [string, string]),
);

export const cityCode = (country: string): string | undefined => codes.get(country);
