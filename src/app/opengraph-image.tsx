import { ImageResponse } from "next/og";

export const alt =
  "VoltePag! — controle financeiro e operacional multi-CNPJ do ecossistema Volte";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#f4f8f5",
          color: "#123d29",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div
          style={{
            width: "1050px",
            height: "490px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "64px",
            borderRadius: "36px",
            backgroundColor: "#ffffff",
            border: "1px solid #dce9df",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              color: "#008f49",
              fontSize: "30px",
              fontWeight: 700,
            }}
          >
            <span
              style={{
                width: "14px",
                height: "14px",
                borderRadius: "50%",
                backgroundColor: "#00b95c",
              }}
            />
            Powered by Volte
          </div>
          <div
            style={{
              marginTop: "24px",
              fontSize: "82px",
              fontWeight: 800,
              letterSpacing: "-4px",
            }}
          >
            VoltePag!
          </div>
          <div
            style={{
              maxWidth: "900px",
              marginTop: "16px",
              color: "#456452",
              fontSize: "34px",
              lineHeight: 1.35,
            }}
          >
            Controle financeiro e operacional multi-CNPJ para o ecossistema Volte.
          </div>
          <div
            style={{
              marginTop: "26px",
              color: "#6b8073",
              fontSize: "22px",
            }}
          >
            Não é um banco.
          </div>
        </div>
      </div>
    ),
    size,
  );
}
