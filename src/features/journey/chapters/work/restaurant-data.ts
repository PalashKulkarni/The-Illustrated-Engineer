export const menu = [
  {id:"paneer", name:"Paneer tikka", price:280, cost:108, units:132},
  {id:"naan", name:"Butter naan", price:65, cost:24, units:218},
  {id:"lassi", name:"Mango lassi", price:110, cost:36, units:94},
  {id:"rice", name:"Jeera rice", price:155, cost:62, units:76},
  {id:"dal", name:"Dal makhani", price:235, cost:112, units:163},
] as const;
type Item = typeof menu[number];
type Cart = Partial<Record<Item["id"],number>>;

export const orders: { label:string; parse:Cart; suggestion:Item["id"]; reason:string }[] = [
  {label:"Two paneer tikka and a butter naan",parse:{paneer:2, naan:1},suggestion:"lassi",reason:"Try a mango lassi with the grilled paneer."},
  {label:"One dal makhani and two butter naan",parse:{dal:1, naan:2},suggestion:"rice",reason:"Add jeera rice as an alternative side for the dal."},
  {label:"Two mango lassis and one jeera rice",parse:{lassi:2,rice:1},suggestion:"paneer",reason:"Paneer tikka pairs with the shared rice."},
];
export const money = (n:number)=>"₹"+n.toLocaleString("en-IN");
const median = (values:number[])=>values.sort((a,b)=>a-b)[Math.floor(values.length/2)];
const unitMedian=median(menu.map(row=>row.units));
const marginMedian=median(menu.map(row=>row.price-row.cost));

export const sampleTaxPercent=5;

export function ticketFor(cart:Cart){
  const items=menu.filter(item=>Boolean(cart[item.id])).map(item=>({...item,quantity:cart[item.id]??0}));
  const subtotal=items.reduce((sum,item)=>sum+item.price*item.quantity,0);
  const total=Math.round(subtotal*(1+sampleTaxPercent/100));
  return {items,subtotal,tax:total-subtotal,total};
}

export function analytics(item:Item,price:number) {
  const unitMargin=item.price-item.cost;
  const popular=item.units>=unitMedian;
  const profitable=unitMargin>=marginMedian;
  const quadrant=popular?(profitable?"Star":"Plow Horse"):(profitable?"Puzzle":"Dog");
  const quantity=Math.floor(item.units*Math.max(.4,1-(price-item.price)/(item.price*1.5)));
  return {unitMargin,quadrant,quantity,estimate:(price-item.cost)*quantity};
}

export const sampleOrder=orders[0];
export const draft=ticketFor(sampleOrder.parse);
export const ticket=ticketFor({...sampleOrder.parse,[sampleOrder.suggestion]:1});
export const pairingCount=orders.filter(order=>order.parse.paneer && order.parse.naan).length;
export const naan=menu[1];
export const projectedPrice=80;
export const baseline=analytics(naan,naan.price);
export const projection=analytics(naan,projectedPrice);
