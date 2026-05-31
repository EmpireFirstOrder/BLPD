let isEditMode = false;
let handbookData = {};
let saveTimeout = null;

const handbookSections = [
    { id: 'ranking', title: '1. Officer Ranking System', key: 'ranking' },
    { id: 'use-of-force', title: '2. Use of Force', key: 'useOfForce' },
    { id: 'weapons', title: '3. Weapons and Equipment', key: 'weapons' },
    { id: 'vehicles', title: '4. Registering Vehicles and Properties', key: 'vehicles' },
    { id: 'transportation', title: '5. Transportation', key: 'transportation' },
    { id: 'arrest', title: '6. Arrest Procedures', key: 'arrest' },
    { id: 'raid', title: '7. Raid Procedures', key: 'raid' },
    { id: 'impounds', title: '8. Impounds', key: 'impounds' },
    { id: 'checkpoints', title: '9. Checkpoints', key: 'checkpoints' },
    { id: 'bank-robbery', title: '10. Bank, Jewellery & Pawn Shop Robberies', key: 'bankRobbery' },
    { id: 'counterfeit', title: '11. Counterfeit & Berry Sales', key: 'counterfeit' },
    { id: 'house-robbery', title: '12. House Robberies', key: 'houseRobbery' },
    { id: 'airdrops', title: '13. Airdrops', key: 'airdrops' },
    { id: 'miscellaneous', title: '14. Miscellaneous Rules & Information', key: 'miscellaneous' }
];

document.addEventListener('DOMContentLoaded', function() {
    const user = getCurrentUser();
    const highCommandRanks = ['Chief', 'Deputy Chief', 'Captain', 'Lieutenant'];
    if (!user || !highCommandRanks.includes(user.rank)) {
        alert('You do not have permission to edit the handbook');
        window.location.href = 'dashboard.html';
        return;
    }
    
    updateUserInfo();
    loadHandbook();
    setupEditToggle();
});

async function loadHandbook() {
    const saved = localStorage.getItem('tppd_handbook');
    if (saved) {
        handbookData = JSON.parse(saved);
    } else {
        handbookData = getDefaultHandbook();
    }
    renderHandbook();
}

function getDefaultHandbook() {
    return {
        ranking: `<h3>1.1 TPPD Ranking Structure</h3>
<p><strong>Chief:</strong> The Chief is the head of the TPPD. He conducts authorization for when raids can occur, hostage situations, busts, use of riot gear, etc. The Chief also deals with anything regarding Public Relations or hiring to specialized units.</p>
<p><strong>Deputy Chief Of Police:</strong> 2nd In command of the TPPD, has every authorization the Chief has.</p>
<p><strong>Captain:</strong> The Captain can conduct authorization for raids. The Captain has the ability to promote and demote people, and the ability to reformat procedures and divisions if the Chief is not available.</p>
<p><strong>Lieutenant:</strong> The Lieutenant can conduct authorization for raids. The Lieutenant has the ability to promote and demote people, and the ability to reformat procedures and divisions if the Chief is not available. First rank in high command.</p>
<p><strong>Master Sergeant:</strong> The Master Sergeant is a rank above Staff Sergeant. They are responsible for keeping the sergeants in line, and handling on the street reports of officers, or otherwise handling civilians on the street.</p>
<p><strong>Staff Sergeant:</strong> Assists Master Sergeant, manages officers</p>
<p><strong>Sergeant:</strong> A Sergeant can be in charge of one of the specialized units or stations around the county. First rank in the supervisor department.</p>
<p><strong>Senior Corporal:</strong> Experienced corporal, mentors lower ranks</p>
<p><strong>Corporal:</strong> May also become a training officer upon application and approval from either the Chief or Lieutenant.</p>
<p><strong>Senior Patrolman:</strong> Veteran officer, mentors patrol</p>
<p><strong>Patrolman:</strong> An officer is now fully certified and is now able to apply to specialized roles/divisions within the PD or stay in the General Duties/Gang unit policing division.</p>
<p><strong>Probationary Officer/Recruit:</strong> A Probationary Officer is an individual who has completed initial police training. A Probationary Officer may perform the normal duties of a standard officer but will be under heavy scrutiny until they pass their probation.</p>`,
        
        useOfForce: `<h3>2.1 Non-Lethal Force</h3>
<p>Non-Lethal force is used to de-escalate situations in which the suspect does not have a weapon present and is not engaged in physical violence. Non-Lethal force includes the use of your open hand or approved blunt melee weapons such as a police-issued baton. Non-lethal force is used to keep protesters away from restricted areas as well as in the transport or takedown of suspects.</p>
<h3>2.2 Lethal Force</h3>
<p>Lethal Force is used when a suspect has a weapon and is deemed a threat by the officer. Try to de-escalate the situation before using lethal force. Remember, an officer's primary weapon is his voice.</p>`,
        
        weapons: `<h3>3.1 Standard Units Approved Weapons</h3>
<p><strong>Recruit:</strong> Pistols (Colt Peacemaker, Colt 1911, ETC)</p>
<p><strong>Patrolman:</strong> Shotguns (Ithaca, Auto-5)</p>
<p><strong>Senior Patrolman:</strong> Submachine Guns/Semi-Automatic Rifle (MP-28, MP-38, Thompson, M1 Garand, Springfield)</p>
<p><strong>Senior Corporal:</strong> Automatic Rifles (Lewis Gun, BAR, Burton, Chauchat, FG-42, STG-44, Fedorov, PPK-42)</p>
<div class="info-box"><p><strong>Note:</strong> If you are a rank above the required rank to obtain a certification, you may keep an additional carry-on weapon (spare gun) in your police locker for use during high-risk scenarios, subject to approval based on your history of weapon loss or misuse.</p></div>`,
        
        vehicles: `<h3>4.1 Registering Vehicles</h3>
<p>As an officer of the law, one of your duties is to register vehicles for whatever civilian may need it. This is a step by step process on how to register a vehicle:</p>
<ol>
<li>First, there is a fee of 5$ to register any vehicle. Collect the fee via an invoice or cash.</li>
<li>Ensure the person you are registering has a valid drivers license. They must show you their license in order to register their vehicle.</li>
<li>Place the license plate on the vehicle in the PD group and type /register onto the plate. The plugin will handle the number assignment.</li>
<li>Check the registry to ensure the vehicle is registered and send the civilian on their way.</li>
</ol>
<p><strong>Command:</strong> To check all registered properties use /vehicles</p>
<h3>4.2 Registering Properties</h3>
<p>As an officer of the law, one of your duties is to register properties for whatever civilian may need it:</p>
<ol>
<li>First, there is a 5$ fee for registering properties. Collect the fee either via cash or via an invoice.</li>
<li>Ensure the property has a deed fit for the building it is on. Without the proper deed, they cannot register a building.</li>
<li>Place the property plate on the property tile next to the deed and type /register onto the property plate. Be sure to place it within the PD group.</li>
<li>The property is now registered and you may resume your duties.</li>
</ol>
<p><strong>Command:</strong> To check all registered properties use /properties</p>
<h3>4.3 Property Number Guide</h3>
<ul>
<li>Garage (01), Small apartment (02), Shop (03), Large apartment (04)</li>
<li>1 story house (05), Office (06), 2 story house (07), Small factory (08)</li>
<li>Hangar (09), Large factory (10), Farm (11), Mansion (12)</li>
</ul>
<div class="info-box"><p><strong>Example:</strong> A 1 story house plate in New Orleans would look like: <strong>NO-05123</strong></p></div>`,
        
        transportation: `<h3>5.1 Standard Patrol Vehicle</h3>
<p>The standard patrol vehicle of the TPPD is the Patrol Car. Your patrol car must include the following items:</p>
<ul>
<li>1 Gas Can</li>
<li>Carjack</li>
<li>Blowtorch</li>
<li>Metal scrap to repair vehicle</li>
</ul>
<div class="info-box" style="background: rgba(239, 68, 68, 0.1); border-left-color: var(--danger-red);">
<p><strong>WARNING:</strong> If the vehicle is damaged or destroyed on patrol for an unnecessary reason it will leave the officer liable to front the bill of the car.</p>
</div>
<h3>5.2 Civilian Vehicles</h3>
<p>While you are on duty, in uniform, and actively working, you may not drive civilian vehicles. All police work is done within the police vehicle.</p>`,
        
        arrest: `<h3>6.1 Making an Arrest</h3>
<p>When you arrest a criminal complete this checklist:</p>
<ol>
<li>Search the prisoner with /search while they are handcuffed to ensure there is no contraband on them.</li>
<li>Allow the prisoner to be uncuffed and pick up their legal belongings.</li>
<li>Handcuff the prisoner again and inform them of formal charges and length of sentence</li>
<li>Use /case to charge the prisoner with the appropriate crimes</li>
</ol>
<h3>6.2 Charges Limits</h3>
<ul>
<li><strong>Max Fine:</strong> 75$ (with LT+ approval: 100$ - without approval can get your fired instantly)</li>
<li><strong>Max Jail Time:</strong> 20 Minutes</li>
<li><strong>Max Bail:</strong> 20$</li>
</ul>`,
        
        raid: `<h3>7.1 Housing Raid Operations</h3>
<p>All housing raids conducted by the Police Department must follow a standardized three-phase system. No phase may be skipped or altered under any circumstances.</p>
<h3>Phase 1 - Manpower Phase (10 minutes)</h3>
<ul>
<li>All defenders must be brought inside the target property</li>
<li>Officers may open or close doors as necessary, but no forced entry is permitted</li>
<li>All lockers and storage containers remain inaccessible</li>
<li>Police officers are permitted to leave and re-enter the designated raid radius</li>
<li>No searching, breaching, or seizure activity may occur</li>
</ul>
<h3>Phase 2 - Preparation Phase (10 minutes)</h3>
<ul>
<li>Position of all doors becomes fixed and doors may no longer be opened or closed</li>
<li>Defenders are permitted to place only whitelisted and approved barricades</li>
<li>Lockers become accessible</li>
<li>Movement outside the raid radius is not permitted</li>
</ul>
<h3>Phase 3 - Raid Phase (15 minutes)</h3>
<ul>
<li>Doors may be opened</li>
<li>Police are authorized to breach entrances using approved equipment</li>
<li>All enforcement actions, including arrests and use of force, must occur within this time window</li>
</ul>
<h3>7.2 Raid Outcomes</h3>
<p><strong>Police Victory:</strong> A raid is considered a Police Department victory when all defenders inside the property are either arrested or killed during the raid phase.</p>
<p><strong>Raid Failure:</strong> A raid is considered a failure if the fifteen-minute raid phase expires without the property being fully secured.</p>
<h3>7.3 Operational Protocol</h3>
<ul>
<li>A housing raid may only be conducted when a command-level officer is online (Chief, Deputy Chief, Captain, Lieutenant)</li>
<li>Minimum of two marked police cruisers, battering ram, and appropriate long firearms required</li>
<li>Establish fifteen-meter security perimeter surrounding the primary entrance</li>
<li>A minimum of two officers must be assigned to perimeter duty</li>
<li>Announce police presence: "Police, open the door" or "Police, search warrant"</li>
<li>If no response is received, officers are authorized to breach using the battering ram</li>
<li>No searching of the property may occur until all suspects have been secured</li>
<li>Suspects must be handcuffed and held inside the property in a secured room</li>
<li>At least one officer must remain assigned to guard detainees at all times</li>
</ul>`,
        
        impounds: `<h3>8.1 Impound Process</h3>
<p>Impounds can occur on multiple occasions, such as not being registered. When impounding a vehicle, you must do 3 things:</p>
<ol>
<li>Put the reason in the /impound command for what the vehicle is being impounded for</li>
<li>Use /impound to impound the vehicle</li>
<li>Take a photo of it or of you holding a camera and screenshot it</li>
</ol>
<h3>8.2 Rules</h3>
<ul>
<li>Only Corporal+ can impound vehicles</li>
<li>Only impound vehicles that are OBSTRUCTING traffic such as a vehicle in the road</li>
<li>If it is parked off-road do not impound it</li>
</ul>`,
        
        checkpoints: `<h3>9.1 Checkpoint Operations</h3>
<p>When operating a checkpoint there are multiple steps and rules to follow:</p>
<ol>
<li>Ask the person kindly to step out of their vehicle and show them their drivers license</li>
<li>Assess their belongings such as visible contraband, weaponry, and illegal clothing</li>
<li>If they possess a firearm enquire for their license</li>
<li>Have them surrender type in /searchinventory on their person, and /ss on their vehicle</li>
<li>If contraband is found, take actions according to the handbook and call for backup</li>
<li>If no contraband is found on their person or in their vehicle open the checkpoint and let them go</li>
</ol>
<div class="info-box" style="background: rgba(239, 68, 68, 0.1); border-left-color: var(--danger-red);">
<p><strong>CRITICAL:</strong> After finishing the operating of a checkpoint make sure you leave it open.</p>
<p><strong>Most important:</strong> Always assess your surroundings for the fact that checkpoints are highly avoided/skipped by criminals. Do not attempt to approach the potential criminal evading checkpoints without a partner.</p>
</div>`,
        
        bankRobbery: `<h3>10.1 Response Rules</h3>
<ul>
<li>You may only have a certain amount of police at scene which is 1.5x the amount of criminals in the UI</li>
<li>You may only show heavy aggression or use grenades/teargas/flashbangs after the 10 minute timer mark</li>
<li>If any civilians give communications to the suspects, the civilian may be charged with the crimes being committed</li>
<li>You must prioritize the life of hostages, and rp and negotiate with the suspects</li>
<li>Highest ranking officer will take primary and lead the bank robbery</li>
<li>It is recommended at least 2 marked police vehicles on scene for cover, and in case suspects flee the scene</li>
</ul>`,
        
        counterfeit: `<h3>11.1 Berry Sales</h3>
<ul>
<li>When the berry sale is announced they have 15 minutes to deliver the shipment</li>
<li>There is a set vehicle for the sales which looks like a criminal type armored bank truck, which may have a machine gun on the back</li>
<li>During the 15 minutes you have to drive around and try to capture the shipment and detain the suspects</li>
<li>You may NOT shoot on sight and you have to treat it as any roleplay scenario</li>
<li>If unsuccessful in countering the shipment before it reaches the sell location, you still have a chance as the criminals have to defend the truck while it unloads</li>
<li>At the start of the shipment where they pick up the car there is NPCs that they have to fight off - be aware of that</li>
</ul>`,
        
        houseRobbery: `<h3>12.1 Response Protocol</h3>
<p>There are multiple NPC and player properties which are robbable across towns, and the map. You must patrol around to make sure we can catch these robberies.</p>
<h3>12.2 Property Types</h3>
<ul>
<li><strong>Player houses:</strong> Significantly harder to rob than NPC houses</li>
<li><strong>NPC houses:</strong> Store few loot items such as coin purses or low tier handguns</li>
</ul>
<h3>12.3 Detection</h3>
<p>The only way we get alerted of the robbery is if the robber creates too much noise such as walking or not crouching.</p>
<h3>12.4 Approach Protocol</h3>
<ul>
<li>State your presence: "This is the Terrebonne Parish Police Department come out with your hands up"</li>
<li>Before engaging in a firefight, try to de-escalate the situation</li>
<li>Gain information on suspects whereabouts</li>
<li>After take actions according to handbook</li>
</ul>`,
        
        airdrops: `<h3>13.1 Airdrop Rules</h3>
<p>An airdrop is a carepackage of loot falling from the sky into the KOS zone. There are multiple rules and regulations regarding the retrieval of airdrops.</p>
<ul>
<li>You can only have max four officers going to an airdrop total</li>
<li>Highest ranking officer decides which officers may attend and what gear is to be used</li>
<li>If airdrop retrieval is successful all officers involved in retrieving may split items equally</li>
<li>Any contraband may NOT be kept and must be sold and given to a high command which you will receive money for</li>
</ul>`,
        
        miscellaneous: `<h3>14.1 Conduct</h3>
<ul>
<li>If an officer is off duty they are to change into civilian clothes. This rule will be heavily enforced.</li>
<li>You must have your FULL uniform on duty as police.</li>
<li>Any form of corruption will see extreme punishment.</li>
<li>You must be Senior Patrolman to tryout for academy trainer.</li>
<li>When responding to any scene the highest ranking person there will take primary.</li>
<li>Follow chain of command and listen to your higher ups.</li>
<li>You may only offroad and reckless drive if chasing a suspect or taking a shortcut to an urgent situation.</li>
</ul>
<h3>14.2 Recording</h3>
<div class="info-box"><p><strong>We REQUIRE police officers to record encounters</strong> for personal job protection (Medal, OBS Studio, Streamlabs, ETC). If someone were to file a report and lie or spin a different story, all reports about officers are taken very seriously.</p></div>
<h3>14.3 Naming Convention</h3>
<p>Your discord name, public name, and private name on Unturned MUST be your badge number and name.</p>
<div class="info-box"><p><strong>Example:</strong> [CA-42] Liam Grant</p></div>
<h3>14.4 Vehicle Restrictions</h3>
<ul>
<li>Aston Police and Sentry Turret vehicles will only be allowed to be owned by Lieutenant+</li>
<li>Commodore Police will only be allowed to be owned by Corporal+</li>
</ul>
<h3>14.5 Service Requirements</h3>
<ul>
<li>No payfarming and being afk while on service as a police officer</li>
<li>As a recruit, you're subjected to be kicked from PD with no reason at all</li>
</ul>
<h3>14.6 Incident Reports</h3>
<p>You MUST create an incident report for every violent situation or crime that happens to you during your time on service. If you do not do this you may be punished accordingly.</p>
<h3>14.7 Patrol Equipment</h3>
<ul>
<li>DO NOT Patrol with any guns beside a pistol, only use high tier weapons for high risk scenarios</li>
<li>DO NOT Patrol with police armored helmets or armored vests</li>
<li>If issued weaponry from the armory, such as a shotgun, it may only be used during high-risk, close-quarters scenarios</li>
</ul>`
    };
}

function renderHandbook() {
    const container = document.getElementById('handbookContent');
    if (!container) return;
    
    container.innerHTML = '';
    
    handbookSections.forEach(section => {
        const card = document.createElement('div');
        card.className = 'card handbook-section';
        card.id = section.id;
        
        card.innerHTML = `
            <div class="section-header">
                <h2>${section.title}</h2>
                <button class="btn edit-btn" onclick="editSection('${section.key}')">Edit This Section</button>
            </div>
            <div class="section-content" id="content-${section.key}">
                ${handbookData[section.key] || ''}
            </div>
        `;
        
        container.appendChild(card);
    });
}

function setupEditToggle() {
    const btn = document.getElementById('editToggleBtn');
    const status = document.getElementById('editStatus');
    
    if (btn) {
        btn.addEventListener('click', function() {
            isEditMode = !isEditMode;
            
            if (isEditMode) {
                btn.textContent = 'Disable Edit Mode';
                btn.classList.add('active');
                status.textContent = 'Edit Mode - Click text to edit';
                document.body.classList.add('edit-mode');
            } else {
                btn.textContent = 'Enable Edit Mode';
                btn.classList.remove('active');
                status.textContent = 'View Mode';
                document.body.classList.remove('edit-mode');
            }
        });
    }
}

function editSection(key) {
    const content = handbookData[key];
    const newContent = prompt('Edit Section Content:\n\n(Copy and paste your updated content, HTML formatting allowed)', content);
    
    if (newContent !== null && newContent !== content) {
        handbookData[key] = newContent;
        saveHandbook();
        renderHandbook();
        
        if (isEditMode) {
            document.body.classList.add('edit-mode');
        }
    }
}

function saveHandbook() {
    showSaveIndicator('saving', 'Saving...');
    
    try {
        localStorage.setItem('tppd_handbook', JSON.stringify(handbookData));
        
        showSaveIndicator('saved', 'Saved!');
        
        setTimeout(() => {
            const indicator = document.getElementById('saveIndicator');
            if (indicator) indicator.classList.remove('show');
        }, 2000);
    } catch (error) {
        console.error('Error saving handbook:', error);
        showSaveIndicator('error', 'Error saving');
    }
}

function showSaveIndicator(type, message) {
    const indicator = document.getElementById('saveIndicator');
    if (!indicator) return;
    
    indicator.className = 'save-indicator show ' + type;
    indicator.textContent = message;
}

window.editSection = editSection;
