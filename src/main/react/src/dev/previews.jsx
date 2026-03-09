import {ComponentPreview, Previews} from '@react-buddy/ide-toolbox'
import {PaletteTree} from './palette'
import AnimatedLogo from "../components/shared/AnimatedLogo";
import Welcome from "../pages/public/Welcome";
import Backdrop from "../components/shared/Backdrop";
import Modal from "../components/ui/Modal";
import App from "../App";
import Home from "../pages/cliente/Home";

const ComponentPreviews = () => {
    return (
        <Previews palette={<PaletteTree/>}>
            <ComponentPreview path="/AnimatedLogo">
                <AnimatedLogo/>
            </ComponentPreview>
            <ComponentPreview path="/ComponentPreviews">
                <ComponentPreviews/>
            </ComponentPreview>
            <ComponentPreview path="/Welcome">
                <Welcome/>
            </ComponentPreview>
            <ComponentPreview path="/Backdrop">
                <Backdrop/>
            </ComponentPreview>
            <ComponentPreview path="/Modal">
                <Modal isOpen={true} handleClose={() => {}}>
                    <div>Test Modal</div>
                </Modal>
            </ComponentPreview>
            <ComponentPreview path="/App">
                <App/>
            </ComponentPreview>
            <ComponentPreview path="/Home">
                <Home/>
            </ComponentPreview>
        </Previews>
    )
}

export default ComponentPreviews


