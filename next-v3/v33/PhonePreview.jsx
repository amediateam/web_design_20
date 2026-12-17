// Independent layered model of the historical laboratory placeholder. Not original product artwork.
function Shadow(){return <span className="phone-shadow" data-phone-layer="shadow" aria-hidden="true"/>}
function Bezel(){return <span className="phone-bezel" data-phone-layer="bezel" aria-hidden="true"/>}
function Reflection(){return <span className="phone-reflection" data-phone-layer="reflection" aria-hidden="true"/>}
function Content(){return <><span className="notch" data-phone-layer="content"/><span className="placeholder">Screen evidence pending</span><i/><i/><i/></>}
function Screen(){return <div className="phone-screen" data-phone-layer="screen"><Content/></div>}
export function PhonePreview(){return <div className="phone phone-layered" data-phone-layer="frame" role="img" aria-label="Abstract phone placeholder"><Shadow/><Bezel/><Screen/><Reflection/></div>}
