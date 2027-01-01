const education = [
  {
    logo: "kku.png",
    name: "มหาวิทยาลัยขอนแก่น (วิทยาเขตหนองคาย)",
    years: "2024 – ปัจจุบัน",
  },
  { logo: "buengburapha.png", name: "โรงเรียนบึงบูรพ์", years: "2022 – 2024" },
  {
    logo: "banese.png",
    name: "โรงเรียนบ้านอีเซ (คุรุราษฎร์วิทยา)",
    years: "2012 – 2022",
  },
];

const experience = [{ name: "ชื่อที่ทำงาน / กิจกรรม", years: "ตำแหน่ง และปี" }];

const glow = (e) => {
  const box = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - box.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - box.top}px`);
};

function List({ title, items }) {
  return (
    <div>
      <h2>{title}</h2>
      {items.map((item) => (
        <div className="item" key={item.name} onPointerMove={glow}>
          {item.logo && (
            <img src={`${import.meta.env.BASE_URL}${item.logo}`} alt="" />
          )}
          <div>
            <h3>{item.name}</h3>
            <p>{item.years}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function History() {
  return (
    <div className="history">
      <List title="การศึกษา" items={education} />
      <List title="ประสบการณ์" items={experience} />
    </div>
  );
}
