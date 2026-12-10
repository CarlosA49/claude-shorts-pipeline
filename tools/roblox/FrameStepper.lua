--[[ FrameStepper: deterministic, drop-proof capture of a scripted Roblox scene.

Studio's MCP video_capture records the client viewport but drops many frames (about 10 effective fps
measured 2026-12-04). Instead of recording in real time, we step the scene: for each output frame n,
apply the scene state at t = n / fps, stamp n as a 12-bit binary code in a strip at the left edge,
and hold it long enough for the recorder to grab at least one copy. tools/roblox_assemble.py decodes
the stamps and rebuilds an exact constant-rate video; the stamp strip is cropped away.

Run from a Client execute_luau during a playtest:
  local FS = loadstring(<this file>)()   -- or paste; the MCP runs with plugin capability
  FS.run{ fps = 60, frames = 600, hold = 0.12, apply = function(t, n) ... end }
apply(t, n) must set EVERYTHING that changes over time (camera CFrame/FOV, AnimationTrack.TimePosition
with speed 0, part CFrames, GUI text). Do not rely on physics, real-time tweens or particles.
Validated: 120/120 stamped frames recovered, monotonic, with 169 recorder drops.
]]
local Players = game:GetService("Players")
local StarterGui = game:GetService("StarterGui")

local FS = {}
local BITS = 12            -- up to 4095 frames per take; longer shots are split into takes
local X, Y0, STEP, SIZE = 4, 40, 12, 10   -- logical pixels (assembler reads these from the manifest)

function FS.setup()
	pcall(function() StarterGui:SetCoreGuiEnabled(Enum.CoreGuiType.All, false) end)
	local pg = Players.LocalPlayer:WaitForChild("PlayerGui")
	local old = pg:FindFirstChild("FrameCode")
	if old then old:Destroy() end
	local g = Instance.new("ScreenGui")
	g.Name = "FrameCode"; g.IgnoreGuiInset = true; g.ResetOnSpawn = false; g.DisplayOrder = 1000
	local bg = Instance.new("Frame")
	bg.BorderSizePixel = 0; bg.BackgroundColor3 = Color3.new(1, 0, 0); bg.ZIndex = 0
	bg.Size = UDim2.fromOffset(SIZE + 8, BITS * STEP + 16); bg.Position = UDim2.fromOffset(0, Y0 - 8); bg.Parent = g
	local bits = {}
	for i = 0, BITS - 1 do
		local f = Instance.new("Frame")
		f.BorderSizePixel = 0; f.Size = UDim2.fromOffset(SIZE, SIZE)
		f.Position = UDim2.fromOffset(X, Y0 + i * STEP); f.Parent = g
		bits[i] = f
	end
	g.Parent = pg
	FS._bits = bits
	return workspace.CurrentCamera.ViewportSize
end

function FS.stamp(n)
	for i = 0, BITS - 1 do
		local on = bit32.band(bit32.rshift(n, i), 1) == 1
		FS._bits[i].BackgroundColor3 = on and Color3.new(1, 1, 1) or Color3.new(0, 0, 0)
	end
end

-- opts: fps, frames, hold (seconds per frame), apply(t, n), start (first frame index, default 0)
function FS.run(opts)
	local vp = FS.setup()
	local r = settings().Rendering
	local prevQ = r.QualityLevel
	r.QualityLevel = Enum.QualityLevel.Level21  -- stop Automatic quality from changing mid-take
	local cam = workspace.CurrentCamera
	cam.CameraType = Enum.CameraType.Scriptable
	local start = opts.start or 0
	local ok, err = pcall(function()
		for n = start, start + opts.frames - 1 do
			opts.apply(n / opts.fps, n)
			FS.stamp(n % 4096)
			local t0 = os.clock()
			repeat task.wait() until os.clock() - t0 >= (opts.hold or 0.12)
		end
	end)
	r.QualityLevel = prevQ
	FS.done = true
	return { ok = ok, err = err, viewport = { vp.X, vp.Y }, layout = { x = X, y0 = Y0, step = STEP, size = SIZE, bits = BITS } }
end

return FS
