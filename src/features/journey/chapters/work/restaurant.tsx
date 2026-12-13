import { baseline, draft, menu, money, naan, orders, pairingCount, projectedPrice, projection, sampleOrder, sampleTaxPercent, ticket } from "./restaurant-data";
import styles from "./work.module.css";

export default function Restaurant({beat}:{beat:number}) {
  const confirmed=beat>=4;
  return <div className={styles.restaurantScenes}>
  <div className={styles.counterStory} data-service={beat} aria-hidden={beat>=5||undefined}>
    <div className={styles.menuLeaf}>
      <header><small>THE DINNER COUNTER</small><strong>À la carte</strong><span>Synthetic menu</span></header>
      <ul>{menu.map(item=><li key={item.id} data-recognized={(beat>=1 && (Boolean(sampleOrder.parse[item.id]) || (confirmed && sampleOrder.suggestion===item.id)))||undefined}>
        <span>{item.name}</span><span>{money(item.price)}</span>
      </li>)}</ul>
    </div>
    <div className={styles.service}>
      <blockquote className={styles.customer} aria-hidden={beat<1||undefined}>
        “<mark>Two paneer tikka</mark> and <mark>a butter naan</mark>, please.”
      </blockquote>
      <div className={styles.serviceSlip} aria-hidden={beat<2||undefined}>
        <span className={styles.micro}>Simulated order parse · {money(draft.total)} incl. tax</span>
        <ul>{draft.items.map(item=><li key={item.id}><b>{item.quantity}×</b> {item.name}</li>)}</ul>
      </div>
      <p className={styles.recommend} aria-hidden={beat<3||undefined}>{confirmed
        ? <><span>Pairing accepted</span>“A mango lassi too, please.”</>
        : <><span>Suggested pairing</span>{sampleOrder.reason}</>}</p>
      <div className={styles.printer} aria-hidden={!confirmed||undefined}>
        <div className={styles.printerMouth}><span>TABLE 04 · CONFIRMED</span><i /></div>
        <div className={styles.paperFeed}>
          <div className={styles.kitchenTicket} aria-label="Sample kitchen ticket">
            <h4>Kitchen ticket</h4>
            <ul>{ticket.items.map(item=><li key={item.id}><span>{item.quantity} × {item.name}</span><span>{money(item.price*item.quantity)}</span></li>)}</ul>
            <dl><div><dt>Subtotal</dt><dd>{money(ticket.subtotal)}</dd></div>
              <div><dt>Sample GST · {sampleTaxPercent}%</dt><dd>{money(ticket.tax)}</dd></div>
              <div className={styles.ticketTotal}><dt>Total</dt><dd data-total={ticket.total}>{money(ticket.total)}</dd></div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  </div>
  <Owner adjusted={beat===6} visible={beat>=5}/>
  </div>;
}

function Owner({adjusted,visible}:{adjusted:boolean;visible:boolean}){
  const unitVolume=Math.max(...menu.map(item=>item.units));
  return <div className={styles.ownerStory} data-adjusted={adjusted||undefined} aria-hidden={!visible||undefined}>
    <div className={styles.ownerVolume}>
      <p className={styles.micro}>Owner module · synthetic sales</p>
      <h4>What earns its place?</h4>
      <p>Units sold by menu item</p>
      <dl>{[...menu].sort((a,b)=>b.units-a.units).map(item=><div key={item.id}>
        <dt>{item.name}</dt><dd><span><i style={{width:`${100*item.units/unitVolume}%`}}/></span><b>{item.units}</b></dd>
      </div>)}</dl>
      <p className={styles.pairing}>Paneer tikka and butter naan appear together in {pairingCount} of {orders.length} example baskets.</p>
    </div>
    <div className={styles.ownerFigures}>
      <div className={styles.matrix}>
        <span className={styles.micro}>High unit volume</span>
        <div className={styles.quadrants}>{["Plow Horse","Star","Dog","Puzzle"].map(label=><div key={label} data-highlight={label===baseline.quadrant||undefined}>{label}{label===baseline.quadrant&&<b>{naan.name}</b>}</div>)}</div>
        <span className={styles.micro}>Low ← Rupee margin per item → high</span>
      </div>
      <dl className={styles.priceStory}>
        <div><dt>{adjusted?"Hypothetical naan price":"Listed naan price"}</dt><dd data-price={adjusted?projectedPrice:naan.price}>{adjusted?<><del>{money(naan.price)}</del> → {money(projectedPrice)}</>:money(naan.price)}</dd></div>
        <div><dt>{adjusted?"Illustrative contribution":"Baseline contribution"}</dt><dd data-estimate={adjusted?projection.estimate:baseline.estimate}>{money(adjusted?projection.estimate:baseline.estimate)}</dd></div>
      </dl>
      <small>{adjusted?projection.quantity:baseline.quantity} {adjusted?"estimated":"observed sample"} units · {money(adjusted?projectedPrice-naan.cost:baseline.unitMargin)} contribution per item</small>
      <span className={styles.estimatedUnits} aria-hidden="true"><i style={{transform:`scaleX(calc(1 - var(--projected,0)*${1-projection.quantity/baseline.quantity}))`}}/></span>
    </div>
  </div>;
}
